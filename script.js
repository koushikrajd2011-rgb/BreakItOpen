const $ = id => document.getElementById(id);
const random = a => a[Math.floor(Math.random() * a.length)];

const stages = [
    ["THE BUILDING", "building", "dragon"],
    ["THE CARDBOARD", "cardboard", "magic"],
    ["THE BRIEFCASE", "briefcase", "hammer"]
];

const effects = {
    bomb: "blast.png",
    timer: "blast.png",
    magic: "blast.png",
    hammer: "hammerimpact 1.png",
    trident: "tridentimpact.png",
    dragon: "dragonattack.png"
};

const colours = {
    bomb: "none",
    timer: "hue-rotate(35deg)",
    magic: "hue-rotate(250deg)",
    hammer: "hue-rotate(180deg)",
    trident: "hue-rotate(145deg)",
    dragon: "hue-rotate(320deg)"
};

const lines = {
    start: ["Well, here goes nothing.", "This should be interesting.", "I've got a goooood feeling about this."],
    before: {
        bomb: "Let's try the old fashioned way.",
        timer: "Tick Tick and a tock...",
        magic: "Multiplies? I can do that. I think.",
        hammer: "Now that's a hammer. Hope im worthy enough for it.",
        trident: "A little help from the sea? Gotta return poseidon's fork after this.",
        dragon: "This could get messy... RUNNNNN!"
    },
    wrong: ["That didn't work.", "Wrong tool. Great.", "Well, that was a waste."],
    correct: ["There we go!", "That did the trick.", "Much better."],
    next: ["Right. Next.", "One down. Keep going, half the people gave up here and you have made it this far.", "What's waiting for me now?"],
    finish: ["Finally. All done.", "I should probably leave before i get an invoice on property damage."]
};

let stage = 0;
let used = [];
let action = null;
let started = false;
let paused = false;
let attacking = false;
let timers = [];

function later(fn, delay) {
    const id = setTimeout(fn, delay);
    timers.push(id);
}

function say(text, callback = null) {
    action = callback;
    $("dialogueText").textContent = text;
    $("dialogue").hidden = false;
}

function continueDialogue() {
    $("dialogue").hidden = true;
    const next = action;
    action = null;
    if (next) next();
}

function update() {
    $("stageName").textContent = stages[stage][0];

    stages.forEach(s => {
        $(s[1]).hidden = s !== stages[stage];
    });

    document.querySelectorAll("[data-weapon]").forEach(button => {
        button.disabled = used.includes(button.dataset.weapon);
    });
}

function startGame() {
    if (started) return;

    started = true;
    $("game").classList.add("started");
    $("intro").hidden = true;
    $("weaponDock").hidden = false;
    $("scene").style.backgroundImage = 'url("artworks/island.png")';

    update();
    say(random(lines.start));
}

function attack(weapon) {
    if (!started || paused || attacking || !$("dialogue").hidden || used.includes(weapon)) return;

    used.push(weapon);
    update();
    say(lines.before[weapon], () => performAttack(weapon));
}

function makeImage(src, className, area) {
    const img = document.createElement("img");
    img.src = "artworks/" + src;
    img.className = className;
    img.alt = "";
    area.append(img);
    return img;
}

function performAttack(weapon) {
    attacking = true;
    const area = $("effects");
    area.replaceChildren();

    const dyna = makeImage("dynamites.png", "dyna-flight", area);
    dyna.style.filter = colours[weapon];

    later(() => {
        dyna.remove();

        if (weapon === "magic") {
            for (let i = 0; i < 5; i++) {
                const blast = makeImage("blast.png", "magic-explosion", area);
                blast.style.left = `${10 + i * 19}%`;
                blast.style.top = `${30 + (i % 2) * 25}%`;
            }
        } else {
            const hit = makeImage(effects[weapon], "attack-effect", area);

            if (weapon === "hammer") hit.classList.add("hammer-spin");
            if (weapon === "trident") hit.classList.add("trident-drop");
            if (weapon === "dragon") hit.classList.add("dragon-attack");
        }

        $("scene").classList.add("shake");

        later(() => {
            area.replaceChildren();
            $("scene").classList.remove("shake");
            attacking = false;

            const correct = stages[stage][2] === weapon;
            say(random(lines[correct ? "correct" : "wrong"]), correct ? nextStage : null);
        }, 1400);
    }, 700);
}

function nextStage() {
    stage++;

    if (stage === 1) {
        $("scene").style.backgroundImage = 'url("artworks/theroomforcarboardandcaseonly.png")';
    }

    if (stage >= stages.length) {
        $("weaponDock").hidden = true;
        say(random(lines.finish), () => {
            $("gameComplete").hidden = false;
        });
        return;
    }

    update();
    say(random(lines.next));
}

function pause() {
    if (!started || attacking || !$("dialogue").hidden) return;

    paused = !paused;
    $("pauseMenu").hidden = !paused;
}

function restart() {
    timers.forEach(clearTimeout);
    timers = [];

    stage = 0;
    used = [];
    action = null;
    paused = false;
    attacking = false;

    $("pauseMenu").hidden = true;
    $("gameComplete").hidden = true;
    $("dialogue").hidden = true;
    $("effects").replaceChildren();
    $("scene").classList.remove("shake");
    $("scene").style.backgroundImage = 'url("artworks/island.png")';
    $("weaponDock").hidden = false;
    $("game").classList.add("started");

    update();
    say(random(lines.start));
}

$("startButton").addEventListener("click", startGame);
$("dialogue").addEventListener("click", continueDialogue);

$("pauseButton").addEventListener("click", pause);
$("resumeButton").addEventListener("click", pause);

$("restartButton").addEventListener("click", restart);
$("pauseRestartButton").addEventListener("click", restart);
$("finishRestartButton").addEventListener("click", restart);

document.querySelectorAll("[data-weapon]").forEach(button => {
    button.addEventListener("click", () => attack(button.dataset.weapon));
});