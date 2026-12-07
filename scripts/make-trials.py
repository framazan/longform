"""Create the fixed PushT action library and rank it with the browser's ONNX graphs.

Requires numpy, Pillow, pymunk and onnxruntime, and the exported graphs in
public/models. This compact teaching environment uses the reference PushT
dimensions, colors, PD controller and relative actions. Its action input scale
is calibrated for the small candidate library, independent of benchmark stats.
"""
import json
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw
import pymunk

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'models'
IMAGE_MEAN = np.array([.485, .456, .406])
IMAGE_STD = np.array([.229, .224, .225])
T_POLYGONS = [
    [(-60, 0), (60, 0), (60, 30), (-60, 30)],
    [(-15, 30), (15, 30), (15, 120), (-15, 120)],
]
START = [256, 402, 256, 260, 0]


def state(agent, block):
    return [*agent.position, *block.position, block.angle]


def simulate(actions):
    space = pymunk.Space()
    space.damping = 0
    agent = pymunk.Body(body_type=pymunk.Body.KINEMATIC)
    agent.position = START[:2]
    block = pymunk.Body(1, 2 * pymunk.moment_for_poly(1, T_POLYGONS[0]))
    block.position = START[2:4]
    shapes = [pymunk.Poly(block, vertices) for vertices in T_POLYGONS]
    block.center_of_gravity = (shapes[0].center_of_gravity + shapes[1].center_of_gravity) / 2
    agent_shape = pymunk.Circle(agent, 15)
    space.add(agent, agent_shape, block, *shapes)
    frames = [START]
    for dx, dy in actions:
        target = agent.position + pymunk.Vec2d(dx, dy) * 100
        for _ in range(10):
            acceleration = 100 * (target - agent.position) - 20 * agent.velocity
            agent.velocity += acceleration * .01
            space.step(.01)
            frames.append(state(agent, block))
    return np.asarray(frames)


def image(pose):
    ax, ay, bx, by, angle = pose
    cosine, sine = np.cos(angle), np.sin(angle)
    frame = Image.new('RGB', (512, 512), 'white')
    draw = ImageDraw.Draw(frame)
    draw.rectangle((5, 5, 506, 506), outline=(211, 211, 211), width=3)
    for polygon in T_POLYGONS:
        draw.polygon(
            [(bx + x * cosine - y * sine, by + x * sine + y * cosine) for x, y in polygon],
            fill=(119, 136, 153),
        )
    draw.ellipse((ax - 15, ay - 15, ax + 15, ay + 15), fill=(65, 105, 225))
    return frame.resize((224, 224), Image.Resampling.BILINEAR)


def normalized(images):
    color = np.asarray([np.asarray(frame) for frame in images]) / 255
    return np.moveaxis((color - IMAGE_MEAN) / IMAGE_STD, -1, 1).astype('float32')


def main():
    candidates = []
    for dx in np.linspace(-.52, .52, 9):
        for dy in [-.96, -.73, -.5]:
            # First move sets the contact side. The remaining moves push upward.
            actions = np.array([[dx, dy * .7], [dx * .5, dy], [0, dy], [0, dy], [0, dy]])
            candidates.append((actions, simulate(actions)))

    settings = ort.SessionOptions()
    settings.intra_op_num_threads = 2
    encoder = ort.InferenceSession(OUT / 'encoder.onnx', settings)
    predictor = ort.InferenceSession(OUT / 'predictor.onnx', settings)
    pictures = [image(START)] + [image(path[-1]) for _, path in candidates]
    embeddings = np.concatenate([
        encoder.run(None, {'pixels': normalized(pictures[idx:idx + 4])})[0]
        for idx in range(0, len(pictures), 4)
    ])
    history = np.broadcast_to(embeddings[0], (len(candidates), 3, 192)).copy()
    action_input = np.zeros((len(candidates), 3, 10), dtype='float32')
    # Replicate the observed embedding to initialize a three-frame context.
    # There are no historical actions before the first move.
    action_input[:, -1] = [action.flatten() / .55 for action, _ in candidates]
    predicted = predictor.run(None, {'history': history, 'actions': action_input})[0]
    costs = ((predicted[:, None] - embeddings[None, 1:]) ** 2).sum(axis=-1)
    choice = costs.argmin(axis=0)
    destinations = []
    for idx, (_, goal_path) in enumerate(candidates):
        picked = candidates[choice[idx]][1][-1]
        end = goal_path[-1]
        shift = np.linalg.norm(end[2:4] - START[2:4])
        error = np.linalg.norm(end[2:4] - picked[2:4]) + 45 * abs(end[4] - picked[4])
        destinations.append((idx, shift, error))
    available = [row for row in destinations if row[1] >= 17]
    if not available:
        raise RuntimeError('The candidate library did not move the T block.')
    # Pick clear goal examples at different angles. Scores are retained as
    # offline fallback results if the reader's device cannot run ONNX.
    selected_goals = []
    for sign in [-1, 0, 1]:
        suitable = [
            row for row in available if
            (abs(candidates[row[0]][1][-1, 4]) < .075 if sign == 0
             else candidates[row[0]][1][-1, 4] * sign >= .075)
        ]
        if suitable:
            selected_goals.append(min(suitable, key=lambda row: row[2] - row[1] * .22))
    if len(selected_goals) < 2:
        selected_goals = sorted(available, key=lambda row: row[2])[:2]
    image(START).save(OUT / 'start.png')
    goals = []
    for i, (idx, shift, error) in enumerate(selected_goals):
        name = f'goal-{i + 1}.png'
        pictures[idx + 1].save(OUT / name)
        goals.append({
            'image': name, 'pose': candidates[idx][1][-1].round(4).tolist(),
            'ranked': costs[:, idx].argsort()[:6].tolist(),
        })
        print(f'{name}: moved {shift:.1f}, chosen final block pose error {error:.1f}')
    info = {
        'source': 'quentinll/lewm-pusht@22b330c',
        'start': START, 'goals': goals,
        'candidates': [
            {'actions': scaled.round(6).tolist(), 'frames': frames[::2].round(4).tolist()}
            for scaled, (_, frames) in zip(action_input[:, -1], candidates)
        ],
    }
    (OUT / 'trials.json').write_text(json.dumps(info, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
