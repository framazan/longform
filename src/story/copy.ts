export const title = 'From Words to Worlds';
export const deck = 'While chatbots learn to predict the next word in a sentence, world models learn how physical space and objects respond to change, whether by constructing three-dimensional environments, generating interactive video, or forecasting motion mathematically so an agent can plan before it acts.';

function paragraphs(text: string) {
  return text.trim().split(/\n\s*\n/);
}

export const story = {
  window: paragraphs(`
Most people encounter artificial intelligence through Large Language Models such as ChatGPT, which split text into chunks called tokens and predict the next token from statistical patterns learned across large text datasets. Modern language models can also accept images by passing pixels through a vision encoder that translates visual data into numeric vectors the language network can process. Because the system is trained to output words, it can describe a scene without computing geometry, velocity, or physical contact, leaving a gap that world models are built to address by learning how spaces are structured and how objects respond when something moves.

Consider a camera that records a ball in midair the instant before it reaches a window, a starting image we can call frame zero. From that shared snapshot, three continuations play out as the ball passes through an opening, rebounds off a closed pane, or breaks the glass. Frame zero records pixel colors and positions at a single instant while omitting the ball’s speed, the thickness of the pane, and whether a faint reflection indicates closed glass, leaving each outcome dependent on physical variables the image cannot settle on its own.

When frame zero is passed to a multimodal language model with a prompt asking what happens next, the image encoder converts the frame into feature vectors that the network combines with the text to produce an answer token by token. The model can list all three outcomes and explain the conditions that favor each one, yet its text objective requires no frame-by-frame estimate of the ball’s trajectory, its point of contact, or how the objects move afterward unless it delegates that calculation to a separate model.

A video world model answers the same question in moving images by taking frame zero as a starting condition and generating a sequence of subsequent frames. Interactive versions also accept control inputs, such as a command to turn the camera or steer a character, and render how the scene changes in response. Holding frame zero fixed while varying the controls yields alternate futures drawn from patterns in the model’s training video, though those generated clips can still contain visual artifacts or break basic laws of physics.

Moving the camera introduces two requirements that separate a flat clip from a coherent environment: sliding sideways must shift the window frame across the image faster than the background—an effect called parallax—and turning away and back must leave the room where it was. A system can produce those effects either by rendering a stored three-dimensional model or by generating new video frames conditioned on earlier ones, two approaches that behave very differently once a user or robot tries to push an object or re-enter a room from another angle.

A second frame would reveal the ball’s speed and direction, and a second camera angle would establish whether the sash is open, yet even both observations would leave the exact fracture pattern of shattering glass unpredictable without data on the material and impact force. Designing a world model requires distinguishing uncertainty that further observation can resolve from uncertainty the forecast must carry forward. We begin with systems that generate explicit three-dimensional scenes and interactive video before turning to architectures that forecast physical change without generating pixels at all.
  `),

  marble: paragraphs(`
World Labs was co-founded in 2024 by Stanford computer vision researcher Fei-Fei Li alongside Justin Johnson, Christoph Lassner, and Ben Mildenhall to pursue spatial intelligence through explicit three-dimensional worlds. Marble, the company’s scene-generation system, produced the cabin below, where moving sideways near the doorway shifts its edge against the back wall and turning away and back restores the same layout. Because your browser renders the room from a stored three-dimensional representation, every new angle follows directly from camera geometry and object placement without calling the generation model again.

The cabin is constructed from three-dimensional Gaussian splats, which are oriented, semi-transparent ellipsoids positioned in space, each storing coordinates, spatial extent, opacity, and view-dependent color. As the camera moves, the renderer projects those ellipsoids onto the screen and blends overlapping contributions from front to back so foreground surfaces obscure whatever sits behind them. Repeating that calculation on every frame creates parallax and smooth navigation, although a splat representation records only appearance and geometry while omitting gravity, mass, and friction.

When World Labs launched Marble in 2025, the system could generate explorable environments from text prompts, photos, video, or rough three-dimensional layouts and export them as video, splats, or polygon meshes. Each file format supports a different workflow: video fixes a single camera path, splats allow free viewpoint navigation around a static scene, and meshes—surfaces built from connected triangles—can be imported into standard three-dimensional software where developers add collision boundaries and physical simulation.

Knowing the coordinates of the cabin’s walls tells a renderer which surfaces are visible, whereas predicting how a wooden crate slides or tips when a robot pushes it requires rules governing contact and force. Games and robotics simulators supply those rules through a separate physics engine, allowing visual rendering and physical behavior to be evaluated independently since a visually convincing corner can still respond incorrectly upon contact.

World Labs has also demonstrated Frameboy, a research prototype built with Atlas, which generates additional views from a seed image and integrates them into a shared spatial context as the user explores. Pairing a persistent geometric structure with on-the-fly generation gives the model concrete spatial evidence to constrain new frames whenever the camera returns to a previously visited part of the scene.
  `),

  genie: paragraphs(`
Google DeepMind’s first Genie paper, published in 2024, took an alternative approach by generating interactive two-dimensional environments directly as video without constructing an explicit three-dimensional model. Trained on unlabeled internet gameplay recordings that lacked controller logs, the 11-billion-parameter system combined a spatiotemporal tokenizer that compressed video patches across space and time into discrete tokens, a latent action model that inferred reusable control codes from frame-to-frame changes, and an autoregressive network that predicted the next video tokens given past frames and a selected code. That architecture allowed a user to steer newly generated video even though the training data never identified which keyboard or controller buttons had been pressed.

The three river recordings in this section come from DeepMind’s Genie 2 demonstration, in which every run begins from the same image generated by Imagen 3 and diverges as a person supplies different steering inputs. Although this page replays recorded runs to place them side by side, the model generated each successive observation live in response to the chosen controls during the demonstration.

Genie 2 expanded the framework from side-scrolling scenes into three-dimensional first-person and third-person environments with interactive objects, maintaining coherent worlds for up to a minute according to DeepMind, with most early clips lasting ten to twenty seconds. Holding the starting river frame fixed while altering the steering sequence functions as a counterfactual experiment that shows the model responds consistently to user input while leaving open whether the simulated motion obeys physical laws.

With Genie 3, DeepMind reported 720p generation at 24 frames per second in its research preview, reducing the delay between steering and visual feedback enough to allow several minutes of continuous interaction. In the canyon flight, sustained steering shifts which wall of the ravine fills the frame, while the painting clip tests spatial memory by turning the camera away from a wall and returning to see whether previously visible details remain intact.

DeepMind’s Genie 4 model card describes an extension that adds synchronized sound and dialogue responding to events in the scene alongside improvements in visual quality, motion, and responsiveness. The same documentation notes continuing failures in object permanence, spatial accuracy, and long-term consistency after multiple edits, a vulnerability rooted in autoregressive generation where every predicted frame becomes part of the input for subsequent frames, allowing small discrepancies to persist and compound.

Systems of this kind allow researchers to produce varied interactive environments without hand-authoring every asset, supplying embodied agents with broader starting conditions for practice. Using such worlds to train a physical robot requires verifying that the simulated response to a motor command matches what the robot will encounter on real hardware, a property that visual fidelity alone cannot confirm.

The difference between a controllable video generator and an explicit geometric model becomes evident when a user leaves a room and loops back by another route, since individually plausible frames can contradict one another about doorway locations, hallway connections, or distances between objects. An explicit three-dimensional scene enforces one shared coordinate system, whereas a video generator relies on attention over past frames and learned internal memory, making long navigation loops where objects leave view a direct test of spatial consistency.

A world model does not have to render scenes for human viewing at all, as shown by DreamerV3, published in Nature in 2025. Its world model compresses observations into a compact internal state, predicts state transitions and task rewards under candidate actions, and trains a control policy on imagined trajectories, enabling the agent to learn to collect diamonds in Minecraft without human demonstrations by preserving only the information needed to improve its decisions.
  `),

  language: paragraphs(`
Multimodal language models pair an image or video encoder with a network trained to predict text tokens, follow instructions, and invoke external tools, enabling them to infer objects, spatial relationships, and likely next events from visual inputs. Because their outputs are written explanations, they are well suited to articulating uncertainty, naming competing interpretations, and asking clarifying questions when a person needs to specify a goal.

The demands change once a model’s predictions must drive a physical control loop, as seen in the gripper animation where several candidate trajectories approach a cup from slightly different angles. To choose a working move, the controller needs an estimate of the clearance around the handle, an account of finger contact, and a quantitative forecast of whether each path grasps the cup or knocks it aside, along with a metric for scoring those predicted states against the goal.

An action-conditioned world model learns that mapping directly from recorded interactions by taking a camera observation before a move, the robot’s measured joint state, and a command, and predicting what the next observation will represent using the post-action frame as the training target. Repeating that process across thousands of interactions tests whether specific commands alter the predicted state consistently, though the model’s reliability remains bounded by the diversity of interventions in its training set.

Evaluation criteria diverge along the same lines: a language model can express a plausible answer in several phrasings and receive credit, whereas a physical controller is checked against geometry and timing, where a plan described accurately in English can still collide with a table. Conversely, the numeric state vectors that guide an accurate controller rarely translate cleanly into a human-readable explanation.

Research on sequence models complicates any strict division between text and spatial representation, notably in an Othello study led by Kenneth Li, where a GPT-style model trained exclusively on text transcripts of legal moves developed an internal representation of the board state that researchers could decode and edit to change its next move. That result demonstrates that next-token prediction can induce structured internal models beyond surface symbols, even though a fixed board game is far simpler than an unfamiliar three-dimensional room.

In practice, modern robotics systems often divide these responsibilities across specialized modules: a language model interprets an instruction and selects a subgoal, a perception encoder converts camera feeds into features, a world model predicts how those features shift under candidate commands, and a controller executes the chosen action and checks the result. Separating those stages allows engineers to isolate whether a failure stemmed from misunderstanding the instruction, misreading the scene, or mispredicting the physics.

Physical grounding also shapes how an agent recovers after an error, because a robot that executes the opening step of a plan and observes that an object slipped unexpectedly must ingest the new camera frame, update its state estimate, and search for a revised action. While a language model can describe that recovery procedure in prose, a control loop requires a mechanism that converts fresh sensory readings directly into updated motor commands.

The underlying training data clarifies why passive video is insufficient on its own: unlabeled video records correlations between events that tend to follow one another, whereas interaction datasets pair observations with known commands, recording which intervention occurred and when. Holding an observation fixed while varying the command tests whether a model forecasts cause and effect in the right direction, provided its training data spans enough settings to separate the effect of an action from cues peculiar to a single room.
  `),

  simulation: paragraphs(`
Classical physics engines already provide the action-conditioned forecasts that a controller needs by storing explicit variables—position, orientation, velocity, and mass—and stepping them forward according to written equations for forces, collision, and friction. Engineers can inspect every assumption and vary initial conditions without collecting new training examples, leaving a learned neural model with little advantage whenever a physical system’s state can be measured cleanly and fits those equations.

Unstructured environments complicate that approach because a camera occludes the back surfaces of objects, entangles shape with lighting and viewpoint, and cannot directly read weight or friction, properties that often become observable only after contact. While an explicit simulator requires accurate state estimates to initialize those variables, a learned model can generate forecasts directly from raw sensor history while retaining only the distinctions needed for the next decision.

Uncertainty can enter a control loop at three points: inferring an inaccurate state because part of an object is hidden, mispredicting motion despite a sound position estimate, or selecting a plan that fails under minor execution errors. A system that forecasts multiple outcomes or attaches uncertainty estimates to its predictions can use that signal to gather another observation before committing to a move.

Learned predictors can also be paired with explicit rules, allowing a robot planner to use geometry to exclude commands that strike a known wall while relying on a learned model to forecast the motion of an object whose friction is unmeasured. In any hybrid system, the practical question is whether the learned component improves decisions on unfamiliar data, which depends on observation quality, action coverage during training, and how closely new tasks resemble the training distribution.
  `),

  pool: paragraphs(`
The pool animation freezes the cue ball just before contact, overlays a grid of tile boundaries on the frame, and strips the shot down to positions and motions to illustrate a change in what a predictor is trained to preserve. A system evaluated on pixel reconstruction incurs a loss penalty whenever a color, shadow, or highlight is slightly off, whereas a feature predictor can forecast the layout and motion of the balls without reproducing every reflection on the table.

That shift relies on an embedding, a numeric vector produced by a neural network to summarize an input. A vision transformer divides an image into patches and produces a grid of vectors rather than a single compressed list for the entire frame, preserving information at multiple spatial locations simultaneously; each vector incorporates context from surrounding patches through attention, and individual numbers rarely correspond to human-named quantities such as ball velocity even though the grid encodes them collectively.

A useful representation must remain stable when irrelevant visual details change while responding immediately when task-relevant geometry shifts. Glare or felt color may help locate a ball without needing to be predicted directly, whereas a change in cue angle alters the contact point and must register in the forecast, since erasing all visual variation would also discard the evidence needed to predict motion.

Researchers check what an embedding retains by freezing the encoder and training a small readout layer to estimate position, recognize an action, or predict a physical quantity from the features. Although a successful readout confirms that the information is accessible in the representation, further experiments are required to show that a predictor uses it reliably and that a planner can turn those forecasts into a working shot.
  `),

  assembly: paragraphs(`
In 2022, Yann LeCun proposed a family of Joint Embedding Predictive Architectures, or JEPAs, in which a predictor matches the representation of a target observation from related context instead of reconstructing raw pixels. Meta applied the framework to images in I-JEPA and to video in V-JEPA; the diagram here traces the separate context and target branches used during V-JEPA 2 video pretraining before showing how an action-conditioned predictor is added for robot control.

V-JEPA 2 divides a video into three-dimensional blocks called tubelets, each spanning two frames in time and sixteen by sixteen pixels in space, and projects each block into a feature vector. To preserve where and when every tubelet appeared, the model applies three-dimensional rotary position embeddings, enabling transformer attention to track relationships across time, height, and width.

During pretraining, the clip passes through two branches: the target branch processes the full video, while the context branch drops contiguous blocks of tubelets. Because the masked pixels never enter the context encoder, the network builds features from the remaining visible regions using transformer attention and relies on the predictor to infer what belongs in the missing positions.

The predictor receives those visible context features along with learned mask tokens that specify the coordinates of each hidden tubelet, outputting one estimated embedding per missing block. Separately, the target encoder processes the unmasked clip to supply the comparison vectors at those exact coordinates, and the training loss computes the mean absolute difference between predicted and target features to update both the predictor and the context encoder.

If both encoders updated freely under that objective, the system could suffer representation collapse by outputting identical constant vectors for every video and reaching zero prediction error without learning useful distinctions. To prevent collapse, a stop-gradient blocks the prediction loss from directly updating the target encoder, whose weights update instead as an exponential moving average of the context encoder so that the target representation changes slowly and remains informative.

Because the feature comparison is evaluated strictly at the masked positions in embedding space, the training loop requires no decoder to reconstruct watchable images, although researchers sometimes attach a separate decoder to inspect what a trained representation retains. The colored grids in the diagram represent arrays of feature vectors schematically, with darker cells indicating masked positions.

Withholding large connected patches across space and time prevents the predictor from solving the objective by copying immediately adjacent pixels, forcing it to model motion and object continuity. Even with block masking, a model trained on finite video can still adopt statistical shortcuts that hold in the training set, making evaluations that alter lighting, viewpoint, or object identity necessary to test whether the features transfer.

To adapt this visual backbone for robotics, Meta built V-JEPA 2-AC by freezing the pretrained video encoder and training a separate predictor that receives encoded observations, robot commands, and end-effector state. Using block-causal attention so that tokens attend only to past and present observations, the predictor forecasts future frame features and can estimate distinct outcomes when different commands are supplied under a fixed visual history.

Those forecasts support planning once a goal is specified in the same embedding space: given a photograph of the desired arrangement, an agent encodes the goal and scores candidate action sequences by comparing their predicted final embeddings against it. If a failing outcome and a succeeding outcome map to similar embeddings, the planner can select an unhelpful sequence, so physical experiments are required to measure how well a trained model executes the plans the architecture makes possible.
  `),

  planning: paragraphs(`
Returning to the pool animation, a candidate shot enters the predictor as an action, and the network estimates how the table’s embedding grid will evolve. The planner proposes multiple shots and scores their predicted outcomes against a goal representation, such as placing the striped ball in a chosen pocket, comparing features directly rather than rendering a video of every candidate attempt.

In model-predictive control, an agent forecasts several steps ahead, executes only the opening step of the highest-scoring plan, gathers a fresh observation, and repeats the search from the updated state. Replanning at each step limits compounding error, which otherwise accumulates whenever one predicted embedding is fed back as the input to the next prediction.

Because the predictor and the search algorithm interact, they can fail in distinct ways: an inaccurate predictor can assign a high score to an infeasible sequence, a limited search can overlook a viable sequence the predictor understood, and a goal representation can omit constraints such as keeping clearance around neighboring objects. Inspecting only the winning rollout conceals which component produced an error.

A learned predictor can also be audited before it is installed on a physical robot by comparing its forecasts against controlled recordings to locate where physical distinctions break down. The next comparison tests whether a feature predictor registers higher prediction error on a ramp sequence whose outcome conflicts with the earlier presence of a wedge.
  `),

  surprise: paragraphs(`
The two physically possible events play first, each showing a metal sphere rolling down an incline: on the left, a red wedge deflects the sphere into the air, while on the right, the incline is clear and the sphere continues downward. The two impossible clips preserve those starting setups while swapping their endings, sending the sphere flat through the wedge and launching it into the air off the empty ramp.

Violation-of-expectation testing compares a model’s prediction error on a physically plausible event against a matched event that breaks a physical regularity, here asking whether the forecast depends on the earlier presence of the wedge. Meta’s IntPhys 2 benchmark uses matched pairs generated in a game engine to test permanence, immutability, spatiotemporal continuity, and solidity, an evaluation on which many models scored well below humans despite receiving the same visual evidence.

This diagnostic runs Meta’s V-JEPA 2 ViT-L checkpoint at its 256-pixel input resolution and reference rate of four frames per second. Because the source clip is shorter than the 64-frame span used in the model’s later training schedule, the analysis uses a 16-frame window from its pretraining configuration: the context encoder receives fourteen frames, the predictor estimates the final two-frame tubelet, and the target encoder supplies observed features from the complete window. Target vectors are normalized across the feature dimension, mean absolute difference is averaged across target patches and features, and samples begin once a full 3.75-second window is available at 0.4-second intervals, forming a focused diagnostic rather than a benchmark evaluation.

The reels display the original source frames after cropping and resizing, advancing one frame at a time as you scroll, while the graph plots the difference in prediction error between each impossible clip and its matching possible clip—wedge against wedge and clear ramp against clear ramp. The possible reels trace the zero baseline, and the impossible reels remain at zero until the first full measurement at 3.76 seconds.

Quentin Garrido and colleagues reported that V-JEPA feature prediction could separate possible from impossible events across several earlier controlled datasets, with accuracy varying by dataset and condition. Later work examined a stricter question: whether prediction errors align with the exact moment and location where a physical violation becomes observable, rather than capturing camera motion, background variation, or ordinary object movement.

Across the nine sampled windows, the mean group difference is −0.00008 normalized-feature error units, and at 5.36 seconds the wedge pair sits at −0.020 while the clear-ramp pair sits at +0.018, pointing in opposite directions. Because the windows overlap heavily and cover only two matched pairs, these figures are descriptive measurements that neither establish that V-JEPA 2 reliably distinguishes these events nor rule out that it could do so under other windows or event-focused analyses.

Averaging feature error across the entire target tubelet—including the static ramp and background—can dilute a localized change around the ball. A follow-up could compare a predefined ball-centered region against equally sized control regions using identical masks and loss across every clip, though two matched pairs remain too small a sample to support general claims about physical reasoning.
  `),

  driving: paragraphs(`
The street animation illustrates temporary occlusion as a cyclist passes behind a parked van and re-emerges, a continuity that a human driver incorporates before acting. While a model trained on passive video can learn regularities of visible motion and occlusion, an agent operating in traffic also needs interventional evidence connecting commands to outcomes, such as how braking force changes stopping distance.

Meta separated those two learning problems in V-JEPA 2 by pretraining the visual encoder on more than one million hours of unlabeled internet video without action labels, then training the action-conditioned predictor on roughly 62 hours of recorded robot interactions containing synchronized camera observations and commands. The 62-hour figure accounts only for that action-adaptation stage built atop the larger video backbone.

For robot control, the researchers supplied image goals, used the predictor to score candidate commands, and moved the robot along the trajectory favored by the planner. Meta reported reaching, grasping, and pick-and-place trials in new lab environments without collecting additional training data from the deployed robots, calling the procedure zero-shot deployment because no site-specific training occurred even though the system relied on its prior video corpus and robot interaction dataset.

Decoupling visual pretraining from action learning reduces the amount of robot data required while clarifying what still needs to be tested. Because the lab trials used specific camera placements, controlled workspaces, and in some cases sequences of visual subgoals, scaling the same pipeline to more varied settings requires demonstrating that both the visual encoder and the action predictor remain accurate as conditions change.
  `),

  push: paragraphs(`
On this board, the controller must move a T-shaped block into an outline that specifies both position and angle using a round pusher that can apply force only through contact without gripping or pulling. Because an off-center push couples rotation with translation, the pusher often has to circle around the block before an action that advances it toward the outline becomes available.

Dragging and rotating the starting block and the target outline independently before pressing Run reveals pale trajectories representing candidate action sequences alongside the brighter path selected by the planner. A trained visual checkpoint scores the candidate outcomes while a physics simulator advances the chosen motion, after which the planner observes the updated state and runs a new search.

Altering the starting orientation demonstrates the difference between greedy motion and multi-step planning, as the pusher must sometimes move away from the outline to reach a usable contact point. A controller that scores actions solely by immediate distance reduction discards that detour, whereas a deeper search retains it because the subsequent contact moves the block into alignment.
  `),

  ami: paragraphs(`
Advanced Machine Intelligence Labs was founded to develop systems that learn predictive models of physical processes for reasoning and planning, with former Meta chief AI scientist Yann LeCun serving as executive chairman and Alexandre LeBrun, co-founder of the health technology company Nabla, serving as chief executive. Launched publicly in March 2026 with operations in Paris, New York, Montreal, and Singapore, the company disclosed a seed round of $1.03 billion.

The company’s published agenda centers on learning representations from continuous sensor streams, maintaining persistent memory, and selecting actions by evaluating their predicted consequences. That direction follows LeCun’s view that video and physical sensors provide richer evidence about how the world changes than text while containing large amounts of unpredictable pixel detail that a latent-space predictor can omit.

Industrial process control extends that challenge beyond single-camera video, since manufacturing environments produce asynchronous streams from cameras, equipment logs, and flow or pressure sensors sampled at different rates. A world model operating in that setting must associate historical commands with subsequent readings while separating changes caused by an intervention from processes already underway, a data problem distinct from generating coherent images.

Persistent memory addresses a related constraint, because a single frame of a closed cabinet omits what sits inside and how it got there, and short prediction windows lose that history across multi-step tasks and interruptions. Storing compact, updatable representations of prior observations allows an agent to carry past evidence into its estimate of hidden states over longer horizons.

Predictive world models operate alongside established alternatives, including policies learned from human demonstrations, explicit geometric simulators, and language models used to break instructions into subtasks. Measuring the practical advantage of a dedicated predictive model requires comparing it against systems that receive the same observations, share the same action space, and train on matched data.

The outcome of AMI’s research program depends on whether representations learned from broad collections of sensor data transfer to unfamiliar equipment, objects, and operating conditions with limited task-specific engineering. Forecasts must remain usable when relevant variables shift, and the system must recognize when available evidence is too weak to support a confident decision—goals that require verification well beyond controlled manipulation demonstrations.

Prediction errors also carry uneven consequences in physical operations, where a system can abstain when sensors drop out or defer to conventional controls when a proposed action falls outside its training experience. Measuring how often those safeguards prevent failures and how they affect task completion provides information that average forecast accuracy alone obscures whenever errors cluster in rare, high-consequence cases.
  `),

  evaluation: paragraphs(`
Evaluation separates a model’s ability to recognize a scene from its ability to forecast how that scene responds to intervention by holding an initial observation fixed, applying a specific command, and comparing the forecast against the recorded outcome. Researchers also alter visible appearance while holding underlying physics constant, or keep appearance fixed while changing a hidden property such as mass or friction, to check whether the model tracks causal dynamics instead of incidental cues.

Defining what qualifies as a new situation shapes how results are interpreted, because an unseen object in a familiar workspace tests a different form of transfer than a new camera angle, an undisclosed material property, or a rearranged control interface. Because strong performance on one axis does not imply generalization across the others, reporting exactly which aspects of the setup changed is necessary to read a success rate accurately.

Generative environments require separate measurements for visual appearance and physical dynamics, as a generated video can look realistic while moving objects inaccurately under user controls or preserve object positions while rendering them crudely. When a generative world is used to train an agent, the relevant test is whether policies learned inside the simulation transfer to the target environment.

For planning agents, measuring the accuracy of an initial trajectory must be paired with testing how the system reacts once that plan stops making sense. Moving a goal mid-execution or introducing an obstacle reveals whether the agent updates its plan from fresh observations or persists with a stale action sequence, separating error recovery from first-attempt planning.

When a system combines a learned encoder, a transition model, a physics simulator, and a search algorithm, a single end-to-end score conceals which component accounts for a gain. Controlled comparisons that swap the encoder while holding the planner fixed, replace the transition model, or truncate recent memory isolate how each module contributes to performance.
  `),

  ending: paragraphs(`
The final window sequence supplies the variable hidden in frame zero by showing that the sash is already open, allowing the ball to pass straight through. That single observation reverses the forecast even though the ball’s initial position and trajectory look nearly identical, illustrating how a model can revise its prediction from one new piece of evidence.

The remaining measurements ask whether a model distinguishes how different actions alter an outcome, how far into the future its forecasts stay reliable, and whether it recognizes when fresh observations demand a revised plan. Language models articulate those alternatives in words, generative models render them as explorable scenes and interactive video, and predictive representations give an agent a way to weigh their consequences quantitatively while it can still choose what to do.
  `),
};