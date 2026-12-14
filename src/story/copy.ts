export const title = 'From Words to Worlds';
export const deck = 'A new generation of AI systems is learning to predict how the physical world changes, and to use those predictions to decide what to do next.';

function paragraphs(text: string) {
  return text.trim().split(/\n\s*\n/);
}

export const story = {
  window: paragraphs(`
Large language models learn patterns in text, generating responses one token, or fragment of text, at a time. Many can also interpret photographs and describe the objects within them. However, they are abysmal at tasks that involve no symbolic work--such as reasoning how objects will move when someone exerts a force on them. This is because the physics can be very complicated. The position and speed of an object may be apparent, but other properties, including the object's material, can be hard to discern. A useful world model must piece together these observations, forecast what could happen next and account for the uncertainty that remains. That requires an understanding of geometry, motion and the forces at work. The newest frontier in AI--world models--seek to develop that understanding through three methods: (1) explorable three-dimensional scenes, (2) interactive video, or (3) compact numerical representations of the physical world.

To understand 
  `),

  marble: paragraphs(`
The cabin you can explore here comes from Marble, developed by World Labs, which Stanford researcher Fei-Fei Li founded in 2024 with Justin Johnson, Christoph Lassner and Ben Mildenhall to develop what the company calls spatial intelligence. As you move through the cabin, your browser renders each new perspective from a stored representation of the room, preserving the spatial arrangement of its contents.

The cabin consists of Gaussian splats, small translucent shapes distributed throughout three-dimensional space, each carrying color and other visual information. A rendering system projects these shapes onto the screen and blends them according to their depth. The underlying representation captures the location and appearance of surfaces, while physical properties such as gravity, mass and friction remain unspecified.

When Marble launched in 2025, it accepted written descriptions, photographs, video and rough 3D layouts, and could export its creations as video, Gaussian splats or polygon meshes. Video provides a recorded perspective, splats allow exploration of a static environment, and meshes give artists editable geometry that can be incorporated into collision and physics systems. Predicting how a crate inside the cabin will slide requires additional information about its physical properties.

World Labs has also demonstrated Frameboy, a research prototype using Atlas that generates new views from an initial image and incorporates them into a shared spatial context. As a user explores, this accumulating representation helps the system preserve details when the camera returns to previously visited locations.
  `),

  genie: paragraphs(`
Google DeepMind’s first Genie paper, published in 2024, described an 11 billion parameter model trained on gameplay recordings without corresponding button inputs. The system compressed video frames into tokens, inferred recurring control patterns from changes between frames, and predicted subsequent tokens using the preceding frames and a selected control. These inferred actions allowed users to steer generated two-dimensional environments without an explicit 3D representation.

The river sequences here come from a demonstration of Genie 2, which extended the approach to three-dimensional environments containing interactive objects and supporting first and third person perspectives. Both sequences begin with the same image produced by Imagen 3, before different steering inputs carry the viewer along different routes. The original demonstration generated these frames live, while this article replays the recorded results. DeepMind reported that environments could remain coherent for up to a minute, with many early demonstrations lasting 10 to 20 seconds.

In a research preview, Genie 3 generated video at 720p and 24 frames per second, supporting several minutes of interaction. The canyon sequence illustrates how steering alters the generated landscape, while the painting sequence examines whether details survive a change in viewpoint. The Genie 4 model card describes responsive sound and dialogue alongside persistent difficulties with object permanence, spatial accuracy and consistency after repeated edits.

Every generated frame becomes part of the information used to produce subsequent frames, allowing small inaccuracies to accumulate as a user explores. Returning to a familiar room may reveal inconsistencies in its arrangement. Video models depend on attention and memory to maintain spatial continuity, while stored 3D scenes maintain their geometry within a shared coordinate system. Interactive generators could provide varied training environments for virtual agents, although training physical robots also requires simulated motor commands to produce realistic physical consequences.

DreamerV3, published in Nature in 2025, compresses observations into an internal state, predicts how actions affect that state and its associated reward, and trains a controller using imagined experience. Through this process, it learned to collect diamonds in Minecraft without human demonstrations.
  `),

  language: paragraphs(`
Ask a robot to retrieve a cup. A multimodal language model with image or video encoders, trained to generate text, follow instructions and use tools, can identify the cup, describe its surroundings and anticipate a fall. Its ability to interpret language helps establish the person's goal. Executing the request requires sufficiently precise forecasts of clearance, contact and the consequences of each possible movement.

An action conditioned world model learns these relationships from records connecting an observation, the robot's current state and a command to the resulting event. Its ability to anticipate the consequences of a new movement depends on the variety of actions and physical situations represented in its training data. Passive video establishes recurring sequences of events, while interaction records identify the commands and timing associated with them. Varying a command under otherwise identical conditions helps establish whether the model captures its causal effect, provided the data covers enough situations to separate causation from coincidence.

Language prediction itself can produce structured internal representations. In a study led by Kenneth Li, researchers trained a GPT style model on textual records of legal Othello moves, discovered an internal representation of the board and altered it to influence the model's subsequent moves. The experiment demonstrated spatial reasoning within the clearly defined rules and boundaries of a board game.

Robotics systems frequently distribute responsibilities across several components. A language model interprets instructions, a perception system processes camera images, a world model forecasts outcomes, and a controller executes movements and monitors their effects. This arrangement helps isolate failures. If the cup begins to slip, the robot must incorporate its latest observations into an updated representation and choose a movement that restores its grasp.
  `),

  simulation: paragraphs(`
Engineers have long predicted physical motion using simulators that explicitly represent position, velocity and mass, applying equations that describe forces, collisions and friction. These systems provide inspectable assumptions and allow researchers to vary experimental conditions freely. When the relevant properties can be measured and the governing physics are established, conventional simulation may already provide sufficiently accurate predictions.

An unfamiliar environment introduces considerable uncertainty. Cameras capture geometry alongside lighting and perspective, conceal portions of objects, and may reveal little about weight or friction until contact occurs. Learned models can use a history of sensor observations to forecast motion directly. Failures may originate in the initial estimate of the scene, the subsequent prediction or a plan that is overly sensitive to execution errors. Estimates of uncertainty can help a robot determine when additional observations are necessary.

Geometric constraints can prevent a collision with a known wall while a learned predictor estimates how an object with uncertain friction will move. The effectiveness of this arrangement depends on the quality of observations, the diversity of training examples and the physical conditions encountered during deployment.
  `),

  pool: paragraphs(`
The pool animation pauses just before the cue ball makes contact, revealing the spatial information needed to anticipate the shot. A system trained to reproduce every pixel must account for changes in reflections and color throughout the scene. Training a model to predict selected visual features allows it to concentrate on the arrangement and movement of the balls.

An embedding is a numerical representation of an input. A vision transformer divides an image into patches and produces a vector of features for each region, preserving spatial information while allowing patches to exchange information through attention. Physical quantities such as velocity may be distributed across many individual features within this representation.

For a pool shot, the representation should remain stable as glare changes and respond when the cue angle shifts. Researchers investigate these properties by training small auxiliary models, known as readouts, to estimate positions, recognize actions or recover physical quantities from the features. These experiments establish which information is accessible within the representation, while subsequent planning tests determine whether a controller uses it reliably.
  `),

  assembly: paragraphs(`
In 2022, Yann LeCun proposed Joint Embedding Predictive Architectures, known as JEPAs, which learn by predicting the numerical representation of a concealed observation from the available context. Meta developed the approach for images through I-JEPA and subsequently extended it to video through V-JEPA. The diagram here follows the training procedure of V-JEPA 2 and its adaptation for controlling robots.

V-JEPA 2 divides video into tubelets, small blocks spanning two frames and 16 by 16 pixels. Each becomes a feature vector containing information about its position in space and time.

The target encoder processes the complete clip, while the context encoder receives a version with large connected regions concealed. A predictor then uses the visible features to estimate the representations of those missing regions, learning to anticipate how objects and their surroundings develop across time.

Training measures the mean absolute difference between predicted and target features at the concealed locations. A stop gradient prevents direct optimization of the target through this objective, and the target encoder's weights slowly follow those of the context encoder through an exponential moving average, helping avoid uninformative representations. Researchers can optionally attach an image decoder to examine the information preserved in the features.

Concealing substantial connected regions limits opportunities to reconstruct missing content from immediately adjacent pixels and encourages the model to capture motion and continuity. Training data can still contain incidental patterns that lead to shortcuts, making variation in lighting, viewpoint and object identity important during evaluation.

For robotics, V-JEPA 2-AC keeps the trained video encoder fixed and learns an additional predictor using visual features, robot commands and the position of the robot's hand or tool. Given candidate commands, the predictor forecasts future representations, allowing a planner to evaluate how closely each anticipated outcome matches an image of its goal. The quality of the resulting decisions depends on whether the representation distinguishes successful outcomes from unsuccessful ones, a question that ultimately requires physical trials.
  `),

  planning: paragraphs(`
Back at the pool table, the predictor estimates how each possible strike changes its feature grid. The planner evaluates those outcomes against a goal, such as placing the striped ball in a pocket, directly scoring the numerical features of each predicted state.

A technique called model predictive control extends this process across several future actions. The controller executes the first movement, observes its consequences and constructs a revised plan from the updated state, limiting the accumulation of forecasting errors through repeated observation. A failure may originate in an inaccurate prediction, an incomplete search of possible actions or a goal representation that overlooks an important constraint such as clearance. Controlled recordings help researchers identify where the system loses information relevant to physical decisions.
  `),

  surprise: paragraphs(`
Watch the metal ball descend the ramp in these recordings. In one sequence, it encounters a red wedge and is deflected into the air. In another, it continues down an unobstructed ramp. Exchanging the endings produces two physically impossible sequences, allowing us to examine whether a model registers the unexpected motion.

Known as a violation of expectation test, this method measures prediction errors for plausible events and corresponding events that violate physical rules. Meta's IntPhys 2 benchmark uses recordings from a game engine to investigate whether models anticipate object permanence, constancy, continuous motion and the resistance of solid objects to penetration. Many tested models achieved lower scores than human observers.

The experiment on this page uses Meta's V-JEPA 2 ViT-L checkpoint at a resolution of 256 pixels and a sampling rate of four frames per second. Because the recordings are shorter than the 64 frame span used in later training, the analysis uses a 16 frame pretraining window. The context encoder receives 14 frames and predicts the final two, while the target encoder processes the entire window. Mean absolute error is averaged across patches and normalized features, with measurements beginning after 3.75 seconds and recurring every 0.4 seconds.

The reels display the original frames, while the graph shows the difference in prediction error between each impossible event and its corresponding plausible event. Earlier work by Quentin Garrido and colleagues found that V-JEPA features distinguished possible and impossible events across several datasets, with performance varying by condition. Subsequent research investigated whether prediction errors specifically concentrate around the location and moment of a physical violation, accounting for unrelated changes in motion and background.

Across nine heavily overlapping windows, the mean difference was −0.00008. At 5.36 seconds, the wedge pair produced a difference of −0.020 and the unobstructed ramp pair produced +0.018. The two pairs provide insufficient evidence for a general conclusion about physical reasoning, and averaging features across the entire target can obscure localized changes around the ball. A subsequent experiment could measure prediction errors within a predefined region surrounding the ball and corresponding control regions of equal size.
  `),

  driving: paragraphs(`
A model watching traffic can learn recurring patterns, including the disappearance of a cyclist behind a van and their eventual reappearance. Learning to control a vehicle also requires observations that connect commands, such as applying the brakes, to changes in motion and stopping distance. Meta used this principle to develop V-JEPA 2, pretraining its visual encoder on more than one million hours of unlabeled internet video and subsequently training an action predictor on approximately 62 hours of robot interactions containing camera observations and corresponding commands.

Using image goals and candidate commands, researchers controlled robots performing reaching, grasping and object placement tasks in unfamiliar laboratory settings without gathering additional training data from the deployed machines. This procedure is known as zero shot deployment, with the system drawing on knowledge acquired from its earlier video and robotics datasets. The experiments involved controlled workspaces and particular camera placements, leaving broader deployment dependent on the reliability of visual representations and action forecasts across changing physical conditions.
  `),

  push: paragraphs(`
A round pusher must guide a block shaped like the letter T into a target outline, aligning its position and orientation using contact alone. A push away from the center can simultaneously rotate and translate the block, requiring the controller to consider movements that initially carry the pusher away from its eventual destination.

Change the starting position of the block or its target to see how the planner adapts. The pale paths represent candidate sequences of actions, and the brighter path indicates the sequence selected by a trained visual model. A physics simulator executes the selected movement before the planner observes the new state and searches again. Searching several moves into the future allows the controller to discover useful detours that a greedy strategy focused on immediate distance reduction would discard.
  `),

  ami: paragraphs(`
Advanced Machine Intelligence Labs, or AMI, is pursuing predictive models of physical processes as a foundation for reasoning and planning. Yann LeCun, formerly Meta's chief AI scientist, serves as executive chairman, and Nabla cofounder Alexandre LeBrun serves as chief executive. The company launched publicly in March 2026 with operations in Paris, New York, Montreal and Singapore, announcing a seed funding round of $1.03 billion.

Its research agenda includes learning from continuous streams of sensor data, maintaining persistent memory and choosing actions according to their predicted consequences. LeCun argues that video and physical sensors provide extensive information about the changing world, which predictive systems can compress into representations that preserve relevant physical detail.

In manufacturing, cameras, equipment logs and sensors measuring pressure or flow produce observations at different rates, requiring a model to associate past commands with subsequent readings while accounting for processes already underway. Persistent memory becomes important across interruptions and extended tasks, particularly when an observation, such as a view of a closed cabinet, leaves its contents and history uncertain.

Evaluating these systems requires controlled comparisons with policies learned from demonstrations, geometric simulators and language models that decompose instructions into steps, using equivalent observations, actions and training data. Practical deployment also depends on generalization to unfamiliar equipment and the ability to identify insufficient evidence. In settings where errors carry serious consequences, a system may need to defer a decision or return control to a conventional controller.
  `),

  evaluation: paragraphs(`
Researchers can distinguish scene recognition from action prediction by holding an initial observation constant, applying a command and evaluating the forecast against the recorded outcome. Varying appearance while preserving physical properties, or altering a concealed property such as mass while preserving appearance, helps establish whether predictions reflect underlying dynamics or incidental visual cues.

Generalization encompasses changes in objects, camera angles, materials and control layouts, each of which deserves explicit evaluation. Interactive generators also require separate measurements of visual quality and responsiveness to controls. For environments used in training, the decisive test is whether the resulting behavior transfers to the physical setting.

Planning evaluations can introduce an obstacle or relocate a goal during execution to measure how effectively a system incorporates new observations and revises its actions. Experiments that independently vary the encoder, predictor or memory component can then establish which architectural decisions contributed to the observed performance.
  `),

  ending: paragraphs(`
From the cabin to the pushing puzzle, the challenge shifts toward predicting the consequences of a decision. Language models articulate possibilities, generative systems create interactive environments, and predictive architectures supply controllers with numerical forecasts. Their practical value depends on how accurately they anticipate the effects of different actions, how long those predictions remain useful and how reliably they recognize when new evidence requires a change of plan. Ultimately, the demands of the physical task determine what constitutes a useful understanding of the world.
  `),
};
