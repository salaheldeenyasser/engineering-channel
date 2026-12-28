# Motion rules for a 60-second scene

Repo copy of the approved brief. Source: [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill), MIT-licensed.

LottieFiles' skill is written with interface animation in mind, where a representative move lasts about 300 ms. Our illustrated Remotion scenes last about a minute. Keep the intent of these nine principles; almost none of the interface timing numbers belong here.

**Project voice overrides the skill's illustration default.** Use calm plus confidence as the baseline, with one urgent beat per scene. That fits the British synthetic narration over a hand-drawn disaster. Do not make the whole scene Playful.

## Scale conversion

| Web-motion reference | Scene-scale reading |
| --- | --- |
| A 300 ms move | About 4 seconds, roughly 13 times longer. Use 4 seconds as a working beat, not a required duration; it is about 1/15 of a 60-second scene. |
| Percentages and ratios | Keep them. They describe relationships, not clock time. |
| One third of a 1920 px landscape width | 640 px. Break a longer path with a meaningful keyframe. |

## Nine principles that transfer

1. **Hero and staging** (Choreography 1, "Lead with the Hero"; Disney 3, "Staging"). Give one claim or object the viewer's attention. Let context settle before the hero moves and keep supporting motion quieter. In episode 1's comparison around 0:27, the 3,000 and 2,811 counters should read as result and reference, not competing heroes.

2. **Counter-motion** (Choreography 3). Keep opposing movement at about 20-30% of the hero's speed. It should clarify direction, force or depth, not start a second story. In episode 1's breakup sequence around 00:22.5, explosions only 0.3 seconds apart read as one event. Use scene beats to separate a true cause and response, or let them read as one impact.

3. **The 1/3 rule** (Core Philosophy, "The 1/3 Screen Rule"; Choreography, "The 1/3 Rules"). Do not send an object more than a third of the frame without a change in direction, speed or arc. In a 1920-wide shot that is 640 px. With three or more moving elements, keep no more than a third active at once. Episode 1's crack was moved to start inside the frame, making its origin visible before the line travels.

4. **Anticipation** (Disney 2). Give the viewer a purposeful cue before the main action: a line tightening, a held target or a shift of attention. For episode 1's 10,000-versus-16,000 cycle comparison, establish the target before the result passes it. Do not add a generic bounce.

5. **Follow-through** (Disney 5). Let attached parts finish after the hero action, then settle into stillness. The probe on its wire in episode 1 read as floating; give the wire and probe a weighted hang so the tether explains their motion.

6. **Three motion layers** (Skill and Core Philosophy, "Three Motion Layers"). Primary is the action the viewer follows (100%); secondary supports it (30-50%); ambient gives the frame quiet life (10-20%). In episode 1's water-tank shot, make the water level primary, the fuselage or tank response secondary, and surface movement restrained ambient detail.

7. **Shares of a scene** (Choreography, "Sequence Structure"). Use setup 20-30%, action 30-40%, resolution 30-40%, choosing a combination that totals 100%. One 60-second split is 15 seconds, 21 seconds, 24 seconds. The episode 1 aluminium, water and breakup material can establish the test, show cycles and failure, then resolve on what the crack and count mean.

8. **Weight and material** (Skill, "Weight Classification"; Disney 11, "Solid Drawing"). Let the material set the motion: metal keeps its shape and stops decisively; water flows and settles; a tether carries weight. Episode 1's cold-worked aluminium, water and probe-on-wire shot should not share one springy style. Let the crack and path carry a breakup, not weightless debris.

9. **Emotion to motion** (Skill, "Emotion-to-Motion Map"; Emotion Mapping, "Core Table" and "Path as Emotional Language"). Calm is smooth and flowing; confidence is direct and decisive; urgency is sharp and straight. Keep the episode 1 disaster narration calm and confident until its single urgent breakup beat, then give the viewer room to absorb it. This project-specific choice replaces the source skill's default Playful illustration style.

## Leave these in the web skill

Do not carry over its millisecond duration table, literal UI Bézier curves, stagger budgets under 500 ms, hover or press timings, component recipes, millisecond duration palette, or squash as a scale keyframe. Shape a scene's beats around narration and the event, not a component's response time.

## Six questions for each scene

1. What should the viewer feel: calm, confident or urgent?
2. What is the hero, and what stays quiet until it lands?
3. What primary action makes the claim visible?
4. What moves against it, and does that counter-motion clarify force?
5. What are the primary, secondary and ambient layers? Which can be reduced?
6. Does a path cross more than a third of the frame without a meaningful keyframe, and where does the scene settle?
