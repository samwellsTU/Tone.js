//--------------------------------------------------------------
//  Tone.js Distortion and Synth Loop Demo
//  --------------------------------------
//  This example introduces how Tone.js simplifies
//  working with oscillators, envelopes, effects,
//  and scheduling compared to the native Web Audio API.
//
//  Students familiar with AudioContext, OscillatorNode,
//  GainNode, etc. should think of Tone.js as providing
//  “wrapper” classes that combine common node patterns
//  (like envelopes, filters, or modulation sources)
//  into high-level musical abstractions.
//
//  In this patch, we’ll:
//    1. Create a few synthesizers (FM, AM, PolySynth, MembraneSynth)
//    2. Route them through a shared distortion effect
//    3. Use Tone.Transport and Tone.Loop for time-based scheduling
//--------------------------------------------------------------


//--------------------------------------------------------------
//  EFFECTS AND SYNTH CREATION
//--------------------------------------------------------------

// Create a distortion effect node with 90% drive
// `.toDestination()` connects it directly to the AudioContext's destination (the speakers)
// Equivalent concept: new WaveShaperNode(audioCtx)
const distortion = new Tone.Distortion(0.9).toDestination();

// Create a Frequency Modulation synthesizer
// FM synths use one oscillator to modulate the frequency of another
// Equivalent concept: using an OscillatorNode modulating another’s frequency parameter
const synthA = new Tone.FMSynth().connect(distortion);

// Create an Amplitude Modulation synthesizer
// AM synths use one oscillator to modulate the amplitude (gain) of another
// Equivalent concept: using an OscillatorNode connected to a GainNode’s gain parameter
const synthB = new Tone.AMSynth().connect(distortion);

// Create a PolySynth — a multi-voice synthesizer made up of several Synth voices
// Here, each voice is a Tone.Synth with custom oscillator partials
// The `partials` array defines harmonic content — like adding harmonics manually
const synthC = new Tone.PolySynth(Tone.Synth, {
    oscillator: {
        partials: [0, 3, 5, 7, 11], // defines a unique timbre
    },
}).connect(distortion);

// Create a percussive drum-like synth using a MembraneSynth
// This is roughly equivalent to a pitch-envelope-modulated sine oscillator
// Great for kick drum or tom-like sounds
const kick = new Tone.MembraneSynth().toDestination();



//--------------------------------------------------------------
//  MAIN LOOP FUNCTION
//--------------------------------------------------------------
const playLoops = function() {

    //----------------------------------------------------------
    // Tone.Loop()
    // -------------
    // Similar to setInterval(), but synchronized to the
    // Tone.Transport timeline. Each loop callback is passed
    // a `time` argument that keeps precise audio timing.
    //----------------------------------------------------------

    // Loop A: plays every quarter note ("4n")
    // Both synthA and the kick play together on each beat.
    const loopA = new Tone.Loop((time) => {
        synthA.triggerAttackRelease("C2", "8n", time);
        kick.triggerAttackRelease("C2", "8n", time);
    }, "4n").start(0);  // start immediately at Transport time 0


    // Loop B: starts offset by an eighth note ("8n")
    // This means it plays “off-beat” in relation to loopA.
    const loopB = new Tone.Loop((time) => {
        synthB.triggerAttackRelease("C4", "16n", time);
    }, "4n").start("8n"); // delayed start = syncopated feel


    // Loop C: starts slightly later ("8n.") — dotted eighth note
    // Dotted timing adds rhythmic variation between the loops.
    const loopC = new Tone.Loop((time) => {
        synthC.triggerAttackRelease("Bb4", "4n", time);
    }, "4n").start("8n.");


    //----------------------------------------------------------
    // Tone.Transport
    // ---------------
    // The Transport acts as a global timeline + clock.
    // All scheduling in Tone.js (Loops, Sequences, Parts)
    // references this master Transport timebase.
    //----------------------------------------------------------

    // Set starting tempo
    Tone.getTransport().bpm.value = 30;

    // Start the Transport — this starts all scheduled loops
    Tone.getTransport().start();

    // Gradually ramp the tempo up to 800 BPM over 8 measures
    // (This demonstrates smooth tempo automation)
    Tone.getTransport().bpm.rampTo(800, "8m");

    // Stop all playback at 20 measures
    // Equivalent to setting a “stop” event on the Transport timeline
    Tone.Transport.schedule((time) => {
        Tone.getTransport().stop(time);
    }, "20m");
}


//--------------------------------------------------------------
//  EVENT LISTENER
//--------------------------------------------------------------

// When the button is clicked, start the loops.
// (Tone.js requires an explicit user gesture to start the AudioContext)
document.querySelector("button").onclick = playLoops;