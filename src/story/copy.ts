export const title = 'From Words to Worlds';
export const deck = 'Chatbots learn to predict the next word in a sentence. World models learn how space and objects respond to change, whether by building three-dimensional environments, generating interactive video, or forecasting motion mathematically so a machine can plan before it acts.';

function paragraphs(text: string) {
  return text.trim().split(/\n\s*\n/);
}

export const story = {
  window: paragraphs(`
Most people meet artificial intelligence through a chatbot like ChatGPT. These systems, known as large language models, break text into small chunks called tokens and learn, from enormous collections of writing, which token tends to come next. Newer versions can also take in pictures: a vision encoder translates the pixels into lists of numbers that the language network can work with. But because such a system is trained to produce words, it can describe a scene without ever calculating the geometry of a room, the speed of an object or what happens when two things touch. World models are built to fill that gap. They learn how spaces are laid out and how objects respond when something moves.

To see the difference, imagine a camera that catches a ball in midair an instant before it reaches a window. Call that image frame zero. Three futures are possible from it: the ball sails through an open window, bounces off a closed pane, or shatters the glass. The image alone cannot say which. It records the colors and positions of pixels at a single moment, but not the ball's speed, the thickness of the glass, or whether a faint reflection means the pane is closed.

Show frame zero to a multimodal language model and ask what happens next, and the image encoder converts it into numbers that the network combines with your question to write an answer one token at a time. The model can list all three outcomes and explain which conditions favor each. What it is not required to do is estimate the ball's path, the point of impact or the motion afterward, at least not unless it hands that job to a separate program.

A video world model takes up the same question in moving images. Given frame zero as a starting point, it generates the frames that follow. Interactive versions also accept controls, such as a command to turn the camera or steer a character, and render how the scene changes in response. Hold frame zero fixed and vary the controls, and the model produces different futures drawn from patterns in its training video. Those clips can still contain visual glitches, or break basic laws of physics.

Letting the camera move raises the bar. Sliding sideways should make the window frame shift across the image faster than the distant background, an effect called parallax. Turning away and back should leave the room where it was. A system can achieve this in two ways: by rendering a stored three-dimensional model, or by generating new video frames conditioned on earlier ones. The two behave very differently once a user, or a robot, tries to push an object or re-enter a room from another angle.

More information would not settle everything. A second frame would reveal the ball's speed and direction, and a second camera angle would show whether the sash is open. But the exact pattern of cracks in shattering glass would stay unpredictable without data on the material and the force of impact. Designing a world model therefore means telling apart two kinds of uncertainty: the kind that more observation can resolve, and the kind a forecast has to carry forward. This story begins with systems that generate explicit three-dimensional scenes and interactive video, then turns to architectures that forecast physical change without generating pixels at all.
  `),

  marble: paragraphs(`
The first approach builds the world in three dimensions. World Labs was co-founded in 2024 by Fei-Fei Li, a Stanford computer vision researcher, along with Justin Johnson, Christoph Lassner and Ben Mildenhall, to pursue what it calls spatial intelligence through explicit three-dimensional worlds. Its scene-generation system, Marble, produced the cabin below. Move sideways near the doorway and its edge shifts against the back wall; turn away and back, and the layout is unchanged. That is because your browser draws the room from a stored three-dimensional representation, so every new angle follows from camera geometry and object placement, with no need to call the generation model again.

The cabin is built from three-dimensional Gaussian splats: tiny, semi-transparent ellipsoids scattered through space, each storing its coordinates, size, opacity and a color that changes with viewing angle. As the camera moves, the renderer projects the ellipsoids onto the screen and blends them from front to back, so nearer surfaces hide what lies behind. Repeating that calculation on every frame produces parallax and smooth navigation. But a splat scene records only how things look and where they are. It knows nothing of gravity, mass or friction.

When World Labs launched Marble in 2025, it could generate explorable environments from text prompts, photos, video or rough three-dimensional layouts, and export them as video, splats or polygon meshes. Each format suits a different job. Video fixes a single camera path. Splats allow free movement around a static scene. Meshes, which are surfaces built from connected triangles, can be imported into standard three-dimensional software, where developers add collision boundaries and physical simulation.

So, clearly, knowing where the cabin's walls are tells a renderer which surfaces are visible, not how a wooden crate will slide or tip when a robot pushes it. Games and robotics simulators get that behavior from a separate physics engine, which lets developers judge appearance and physical behavior independently. A corner can look convincing and still respond wrongly when something hits it.

World Labs has also shown Frameboy, a research prototype built with a system called Atlas. From a single seed image, it generates additional views and folds them into a shared spatial context as the user explores. Pairing a persistent geometric structure with on-the-fly generation gives the model firm spatial evidence to constrain new frames whenever the camera returns to a place it has already been.
  `),

  genie: paragraphs(`
Google DeepMind took a different route. Its first Genie paper, published in 2024, generated interactive two-dimensional environments directly as video, with no explicit three-dimensional model underneath. The 11-billion-parameter system was trained on unlabeled internet gameplay recordings that came without any record of which buttons were pressed. It had three parts: a tokenizer that compressed video patches across space and time into discrete tokens; a latent action model that inferred reusable control codes from the changes between frames; and an autoregressive network, meaning one that generates output step by step, each step based on what came before, which predicted the next video tokens from past frames and a chosen code. The design let a user steer newly generated video even though the training data never said which button did what.

The three river recordings in this section come from DeepMind's Genie 2 demonstration. Each begins from the same image, generated by Imagen 3, and diverges as a person supplies different steering inputs. This page replays recorded runs so they can sit side by side, but during the demonstration the model generated each new frame live in response to the controls.

Genie 2 widened the framework from side-scrolling scenes to three-dimensional first-person and third-person environments with interactive objects. DeepMind said it could keep a world coherent for up to a minute, though most early clips ran ten to twenty seconds. Holding the starting river frame fixed while changing the steering works as a counterfactual experiment: it shows that the model responds consistently to what the user does, but not whether the simulated motion obeys physics.

With Genie 3, DeepMind reported 720p video at 24 frames per second in a research preview, cutting the lag between steering and visual feedback enough to allow several minutes of continuous interaction. In the canyon flight, sustained steering changes which wall of the ravine fills the frame. The painting clip tests spatial memory: the camera turns away from a wall and then returns, to see whether the details that were there before are still intact.

The model card for Genie 4 describes synchronized sound and dialogue that respond to events in the scene, along with better visual quality, motion and responsiveness. It also acknowledges continuing failures in object permanence, spatial accuracy and long-term consistency after repeated edits. Those weaknesses are rooted in autoregressive generation itself: each predicted frame becomes input for the next, so small errors can persist and compound.

Still, systems like these let researchers produce varied interactive environments without hand-building every asset, giving virtual agents a wider range of situations to practice in. Using such worlds to train a physical robot is a bigger claim. It requires confirming that the simulated response to a motor command matches what the robot will meet on real hardware, which visual fidelity alone cannot show.

The gap between a controllable video generator and an explicit geometric model shows up when a user leaves a room and loops back by another route. Individually plausible frames can contradict one another about where doors are, how hallways connect or how far apart things sit. An explicit three-dimensional scene enforces a single shared coordinate system. A video generator relies on attention over past frames, a mechanism for weighing which earlier moments matter, and on learned internal memory. Long loops in which objects leave view are therefore a direct test of spatial consistency.

A world model need not produce scenes for human eyes at all. DreamerV3, published in Nature in 2025, compresses its observations into a compact internal state, predicts how that state changes under candidate actions and what reward results, and trains its control policy on imagined trajectories. It learned to collect diamonds in Minecraft without human demonstrations, keeping only the information needed to improve its decisions.
  `),

  language: paragraphs(`
That last idea, a model that predicts without drawing, raises the question of where language models fit. Multimodal language models pair an image or video encoder with a network trained to predict text tokens, follow instructions and call outside tools. From visual input they can infer objects, spatial relationships and likely next events. Because their output is written explanation, they are good at laying out uncertainty, naming competing interpretations and asking clarifying questions when a person needs to specify a goal.

The demands change once a model's predictions have to drive a physical control loop, the cycle in which a machine senses, decides and acts. In the gripper animation, several candidate trajectories approach a cup from slightly different angles. To pick one that works, the controller needs an estimate of the clearance around the handle, an account of how the fingers will make contact, and a quantitative forecast of whether each path grasps the cup or knocks it aside, plus a way to score those predicted outcomes against the goal.

An action-conditioned world model learns that mapping directly from recorded interactions. It takes a camera observation from before a move, the robot's measured joint state and a command, and predicts what the next observation will look like, using the frame recorded after the action as the answer key. Repeated across thousands of interactions, this tests whether particular commands change the predicted state in consistent ways. Its reliability is bounded, though, by how varied the interventions in its training set were.

Evaluation diverges along the same lines. A language model can express a plausible answer in several phrasings and get credit for each. A physical controller is checked against geometry and timing, and a plan described accurately in English can still send the arm into a table. The reverse is also true: the numeric state vectors that guide an accurate controller rarely translate cleanly into explanations a person can read.

Research on sequence models complicates any strict divide between text and spatial understanding. In an Othello study led by Kenneth Li, a GPT-style model was trained only on text transcripts of legal moves. It nonetheless developed an internal representation of the board that researchers could decode, and even edit to change the model's next move. The result shows that next-token prediction can give rise to structured internal models that go beyond surface symbols, though a fixed board game is far simpler than an unfamiliar three-dimensional room.

In practice, modern robotics systems often split the work among specialized modules. A language model interprets an instruction and picks a subgoal. A perception encoder turns camera feeds into features. A world model predicts how those features will shift under candidate commands. A controller carries out the chosen action and checks the result. The separation lets engineers pin down whether a failure came from misunderstanding the instruction, misreading the scene or mispredicting the physics.

Physical grounding also shapes how an agent recovers from a mistake. Suppose a robot carries out the first step of a plan and sees that an object has slipped. It must take in the new camera frame, update its estimate of the situation and search for a revised action. A language model can describe that recovery in prose; a control loop needs a mechanism that turns fresh sensor readings directly into updated motor commands.

The training data explains why passive video is not enough by itself. Unlabeled video records which events tend to follow one another. Interaction datasets pair observations with known commands, noting which intervention happened and when. Holding an observation fixed while varying the command tests whether a model forecasts cause and effect in the right direction, provided the training data spans enough settings to separate the effect of an action from cues peculiar to a single room.
  `),

  simulation: paragraphs(`
Predicting what an action will do is not a new problem, and engineers have long had a tool for it. Classical physics engines already supply the kind of forecast a controller needs. They store explicit variables, such as position, orientation, velocity and mass, and step them forward using written equations for force, collision and friction. Engineers can inspect every assumption and vary starting conditions without collecting new training examples. When a physical system can be measured cleanly and fits those equations, a learned neural model has little to add.

Messy, unstructured environments are harder. A camera cannot see the back of an object, mixes up shape with lighting and viewpoint, and cannot read weight or friction directly; those properties often reveal themselves only on contact. An explicit simulator needs accurate state estimates to fill in its variables. A learned model can instead forecast directly from the raw history of sensor readings, keeping only the distinctions needed for the next decision.

Uncertainty can creep into a control loop at three points: inferring the wrong state because part of an object is hidden, mispredicting motion despite a sound estimate of position, or choosing a plan that fails under small execution errors. A system that forecasts several outcomes, or attaches uncertainty estimates to its predictions, can use that signal to gather another observation before committing to a move.

Learned predictors can also be paired with explicit rules. A robot planner might use geometry to rule out commands that hit a known wall, while relying on a learned model to forecast the motion of an object whose friction is unknown. In any such hybrid, the practical question is whether the learned part improves decisions on unfamiliar data. That depends on the quality of the observations, how many kinds of actions the training covered, and how closely new tasks resemble the old ones.
  `),

  pool: paragraphs(`
What a learned predictor should keep, and what it can safely throw away, is the central design choice. The pool animation freezes the cue ball just before contact, overlays a grid of tile boundaries on the frame, and strips the shot down to positions and motions. A system graded on reconstructing pixels is penalized whenever a color, shadow or highlight is slightly off. A system that predicts features can forecast the layout and motion of the balls without reproducing every reflection on the table.

That shift depends on an embedding: a list of numbers produced by a neural network to summarize an input. A vision transformer splits an image into patches and produces a grid of such lists, rather than one compressed summary of the whole frame, so information at many spatial locations is preserved at once. Each list takes in context from neighboring patches through attention, and individual numbers rarely correspond to quantities people name, like a ball's velocity, even though the grid encodes them collectively.

A useful representation has to stay stable when irrelevant visual details change, and respond immediately when task-relevant geometry shifts. Glare or the color of the felt may help locate a ball without needing to be predicted. A change in the cue's angle alters the point of contact and must register in the forecast. Erasing all visual variation would throw away the evidence needed to predict motion.

Researchers check what an embedding retains by freezing the encoder and training a small readout layer to estimate a position, recognize an action or predict a physical quantity from the features. A successful readout shows the information is accessible. It does not show that a predictor uses it reliably, or that a planner can turn the forecasts into a working shot. Further experiments are needed for that.
  `),

  assembly: paragraphs(`
The best-known version of this idea comes from Yann LeCun, who in 2022 proposed a family of designs called Joint Embedding Predictive Architectures, or JEPAs. Instead of reconstructing raw pixels, a JEPA's predictor tries to match the representation of a target observation from related context. Meta applied the idea to images in I-JEPA and to video in V-JEPA. The diagram here traces the separate context and target branches used in V-JEPA 2's video pretraining, then shows how an action-conditioned predictor is added for robot control.

V-JEPA 2 begins by dividing a video into three-dimensional blocks called tubelets, each spanning two frames in time and sixteen by sixteen pixels in space, and projecting each block into a feature vector. To preserve where and when each tubelet appeared, the model applies three-dimensional rotary position embeddings, which let transformer attention keep track of relationships across time, height and width.

During pretraining, the clip passes through two branches. The target branch sees the full video. The context branch has contiguous blocks of tubelets removed. Because the masked pixels never reach the context encoder, the network must build features from the regions it can see, using transformer attention, and rely on the predictor to infer what belongs in the missing positions.

The predictor receives those visible context features along with learned mask tokens that mark the coordinates of each hidden tubelet, and outputs one estimated embedding per missing block. Meanwhile, the target encoder processes the unmasked clip to supply the answers at those exact coordinates. The training loss is the mean absolute difference between predicted and target features, and it is used to update both the predictor and the context encoder.

There is a trap in this setup. If both encoders could update freely under that objective, the system could suffer representation collapse: output identical constant vectors for every video and reach zero prediction error without learning anything useful. To prevent it, a stop-gradient blocks the prediction loss from directly updating the target encoder. The target's weights instead follow an exponential moving average of the context encoder's, so the target representation changes slowly and stays informative.

Because the comparison happens only at the masked positions and only in embedding space, the training loop needs no decoder to reconstruct watchable images, although researchers sometimes attach a separate decoder to inspect what a trained representation retains. The colored grids in the diagram stand for arrays of feature vectors, shown schematically, with darker cells marking masked positions.

Hiding large connected patches across space and time keeps the predictor from solving the task by copying adjacent pixels, forcing it to model motion and object continuity. Even so, a model trained on finite video can adopt statistical shortcuts that hold in its training set. Tests that alter lighting, viewpoint or object identity are needed to see whether the features transfer.

To adapt this visual backbone for robotics, Meta built V-JEPA 2-AC. It freezes the pretrained video encoder and trains a separate predictor that takes encoded observations, robot commands and the state of the robot's end effector, the part that does the grasping or pushing. The predictor uses block-causal attention, so each token attends only to past and present observations. It forecasts the features of future frames, and can estimate different outcomes when different commands are supplied under the same visual history.

Those forecasts support planning once a goal is expressed in the same embedding space. Given a photograph of the desired arrangement, an agent encodes the goal and scores candidate action sequences by comparing their predicted final embeddings against it. The scheme has a weak point: if a failing outcome and a succeeding one map to similar embeddings, the planner can pick an unhelpful sequence. Physical experiments are therefore needed to measure how well a trained model carries out the plans the architecture makes possible.
  `),

  planning: paragraphs(`
Back to the pool animation to see how that planning works. A candidate shot enters the predictor as an action, and the network estimates how the table's embedding grid will evolve. The planner proposes many shots and scores their predicted outcomes against a goal representation, such as the striped ball in a chosen pocket. It compares features directly, rather than rendering a video of every attempt.

Planning of this kind often uses model-predictive control. The agent forecasts several steps ahead, carries out only the first step of the highest-scoring plan, takes a fresh observation and searches again from the updated state. Replanning at every step limits compounding error, which otherwise builds up whenever one predicted embedding is fed back in as the input for the next prediction.

Because the predictor and the search algorithm work together, they can fail in different ways. An inaccurate predictor can give a high score to an infeasible sequence. A limited search can miss a workable sequence the predictor understood. A goal representation can leave out constraints, such as keeping clearance around neighboring objects. Looking only at the winning plan hides which component made the mistake.

A learned predictor can also be audited before it is installed on a physical robot, by comparing its forecasts against controlled recordings to find where physical distinctions break down. The next test asks whether a feature predictor shows more prediction error on a ramp sequence whose outcome contradicts the earlier presence of a wedge.
  `),

  surprise: paragraphs(`
The two physically possible events play first. Each shows a metal sphere rolling down an incline. On the left, a red wedge deflects the sphere into the air; on the right, the incline is clear and the sphere keeps rolling downward. The two impossible clips keep those starting setups but swap the endings: the sphere passes flat through the wedge, and launches into the air off the empty ramp.

This is a violation-of-expectation test, a method borrowed from studies of how infants react to impossible events. It compares a model's prediction error on a plausible event with its error on a matched event that breaks a physical regularity, here asking whether the forecast depends on the earlier presence of the wedge. Meta's IntPhys 2 benchmark uses matched pairs generated in a game engine to test permanence, immutability, spatiotemporal continuity and solidity. On it, many models scored well below humans who saw the same footage.

This diagnostic runs Meta's V-JEPA 2 ViT-L checkpoint at its 256-pixel input resolution and reference rate of four frames per second. The source clip is shorter than the 64-frame span used in the model's later training, so the analysis uses a 16-frame window from its pretraining setup. The context encoder receives fourteen frames, the predictor estimates the final two-frame tubelet, and the target encoder supplies the observed features from the complete window. Target vectors are normalized across the feature dimension, and the mean absolute difference is averaged across target patches and features. Samples begin once a full 3.75-second window is available, then repeat at 0.4-second intervals.

The reels show the original source frames, cropped and resized, advancing one frame at a time as you scroll. The graph plots the difference in prediction error between each impossible clip and its matching possible clip: wedge against wedge, and clear ramp against clear ramp. The possible reels trace the zero baseline. The impossible reels stay at zero until the first full measurement at 3.76 seconds.

Earlier research gives context. Quentin Garrido and colleagues reported that V-JEPA feature prediction could separate possible from impossible events across several controlled datasets, with accuracy varying by dataset and condition. Later work asked a stricter question: whether prediction errors line up with the exact moment and place where a violation becomes observable, rather than simply tracking camera motion, background variation or ordinary object movement.

Across the nine sampled windows, the mean group difference is −0.00008 in normalized-feature error units. At 5.36 seconds, the wedge pair sits at −0.020 while the clear-ramp pair sits at +0.018, pointing in opposite directions. The windows overlap heavily and cover only two matched pairs, so these figures are descriptive. They do not establish that V-JEPA 2 reliably tells these events apart, and they do not rule out that it could under other windows or event-focused analyses.

One limitation is that averaging error across the whole target tubelet, including the static ramp and background, can dilute a localized change around the ball. A follow-up could compare a predefined ball-centered region against equally sized control regions, using identical masks and loss across every clip. Two matched pairs would still be too small a sample to support general claims about physical reasoning.
  `),

  driving: paragraphs(`
Predicting what a scene will do is one thing; predicting what your own actions will do is another. The street animation shows a cyclist passing behind a parked van and re-emerging, an example of temporary occlusion. A human driver factors in that continuity before acting. A model trained on passive video can learn regularities of visible motion and occlusion, but an agent operating in traffic also needs interventional evidence, meaning proof of how its own commands lead to outcomes, such as how braking force changes stopping distance.

Meta separated those two learning problems in V-JEPA 2. It pretrained the visual encoder on more than one million hours of unlabeled internet video, with no action labels, then trained the action-conditioned predictor on roughly 62 hours of recorded robot interactions that paired camera observations with commands. The 62-hour figure covers only that action-adaptation stage, which sits atop the far larger video backbone.

For robot control, the researchers supplied image goals, used the predictor to score candidate commands and moved the robot along the trajectory the planner favored. Meta reported reaching, grasping and pick-and-place trials in new lab environments without collecting additional training data from the deployed robots. It calls this zero-shot deployment, since no site-specific training took place, though the system still relied on its earlier video corpus and robot interaction dataset.

Decoupling visual pretraining from action learning reduces the robot data required, and clarifies what still needs testing. The lab trials used specific camera placements and controlled workspaces, and in some cases sequences of visual subgoals. Scaling the same pipeline to more varied settings means showing that both the visual encoder and the action predictor stay accurate as conditions change.
  `),

  push: paragraphs(`
A harder test of planning is a pushing puzzle. On this board, the controller must move a T-shaped block into an outline that specifies both position and angle. It does so with a round pusher that can apply force only by touching the block; it cannot grip or pull. Because an off-center push couples rotation with sliding, the pusher often has to circle around the block before it can make a move that advances it toward the outline.

Before pressing Run, you can drag and rotate the starting block and the target outline independently. Pale trajectories then show candidate action sequences alongside the brighter path the planner selects. A trained visual checkpoint scores the candidate outcomes, and a physics simulator advances the chosen motion, after which the planner observes the updated state and searches again.

Changing the starting orientation shows the difference between greedy motion and multi-step planning. The pusher must sometimes move away from the outline to reach a usable contact point. A controller that scores actions solely by how much they shrink the immediate distance throws that detour out; a deeper search keeps it, because the contact that follows moves the block into alignment.
  `),

  ami: paragraphs(`
The commercial stakes of these ideas are now large enough to attract serious money. Advanced Machine Intelligence Labs, or AMI, was founded to build systems that learn predictive models of physical processes for reasoning and planning. Yann LeCun, the former chief AI scientist at Meta, is executive chairman, and Alexandre LeBrun, co-founder of the health technology company Nabla, is chief executive. The company launched publicly in March 2026 with operations in Paris, New York, Montreal and Singapore, and disclosed a seed round of $1.03 billion.

Its published agenda centers on learning representations from continuous streams of sensor data, maintaining persistent memory, and choosing actions by evaluating their predicted consequences. That direction follows LeCun's view that video and physical sensors offer richer evidence about how the world changes than text does, while also containing vast amounts of unpredictable pixel detail that a predictor working in latent, or compressed, space can leave out.

Industrial process control stretches the challenge beyond a single camera. Manufacturing environments produce asynchronous streams from cameras, equipment logs, and flow or pressure sensors sampled at different rates. A world model in that setting must link past commands to later readings, while separating changes caused by an intervention from processes already underway. That is a data problem distinct from generating coherent images.

Persistent memory addresses a related limit. A single frame of a closed cabinet omits what sits inside and how it got there, and short prediction windows lose that history across multi-step tasks and interruptions. Storing compact, updatable representations of earlier observations lets an agent carry past evidence into its estimate of hidden states over longer horizons.

Predictive world models also have to compete with established alternatives: policies learned from human demonstrations, explicit geometric simulators, and language models that break instructions into subtasks. Measuring the practical advantage of a dedicated predictive model requires comparing it with systems that receive the same observations, share the same action space and train on matched data.

Whether AMI's research succeeds depends on whether representations learned from broad collections of sensor data transfer to unfamiliar equipment, objects and operating conditions with limited task-specific engineering. Forecasts must stay usable when relevant variables shift, and the system must recognize when the evidence is too weak to support a confident decision. Those goals demand verification well beyond controlled manipulation demos.

The stakes of prediction errors are also uneven in physical operations. A system can abstain when sensors drop out, or defer to conventional controls when a proposed action falls outside its training experience. Measuring how often those safeguards prevent failures, and how they affect task completion, gives information that average forecast accuracy alone obscures, since errors tend to cluster in rare, high-consequence cases.
  `),

  evaluation: paragraphs(`
That raises the question of how anyone should judge these systems. Evaluating a world model starts with separating two abilities: recognizing a scene and forecasting how it responds to intervention. Researchers hold an initial observation fixed, apply a specific command and compare the forecast with the recorded outcome. They also change how things look while holding the underlying physics constant, or keep appearance fixed while changing a hidden property such as mass or friction, to check whether the model tracks causal dynamics rather than incidental cues.

How results are read depends on what counts as a new situation. An unseen object in a familiar workspace tests a different kind of transfer than a new camera angle, an undisclosed material property or a rearranged control interface. Strong performance on one axis does not imply generalization across the others, so a success rate can only be interpreted when the report says exactly which parts of the setup changed.

Generative environments need separate measurements for appearance and for physical dynamics. A generated video can look realistic while objects move inaccurately under the user's controls, or keep objects in the right places while rendering them crudely. When a generated world is used to train an agent, the test that matters is whether the policies learned inside the simulation transfer to the target environment.

For planning agents, the accuracy of a first trajectory has to be paired with a test of how the system reacts once that plan stops making sense. Moving the goal mid-execution, or introducing an obstacle, reveals whether the agent updates its plan from fresh observations or sticks with a stale sequence of actions. That separates error recovery from first-attempt planning.

And when a system combines a learned encoder, a transition model, a physics simulator and a search algorithm, a single end-to-end score hides which component accounts for a gain. Controlled comparisons help: swap the encoder while holding the planner fixed, replace the transition model, or truncate recent memory, and see how each module contributes.
  `),

  ending: paragraphs(`
Return, finally, to the window. The last sequence supplies the variable that was hidden in frame zero: the sash is already open, and the ball passes straight through. That single observation reverses the forecast even though the ball's starting position and trajectory look nearly identical. It shows how a model can revise a prediction on the strength of one new piece of evidence.

The remaining questions are whether a model can tell how different actions alter an outcome, how far into the future its forecasts stay reliable, and whether it recognizes when fresh observations call for a new plan. Language models can lay out those alternatives in words. Generative models render them as explorable scenes and interactive video. Predictive representations give an agent a way to weigh their consequences in numbers, while it can still choose what to do.
  `),
};