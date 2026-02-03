let handPose;
let video;
let hands = [];
let noise;
let points = [];
let total = 1000;
let angle = 0;

let noiScl = 0.5;
let uOff = 0;
let r = 200;

function preload() {
    handPose = ml5.handPose({flipped: true});
}

function setup() {
    createCanvas(1200, 720, WEBGL);
    video = createCapture(VIDEO);
    video.size(1200, 720);
    video.hide();
    handPose.detectStart(video, gotHands);

    noise = new OpenSimplexNoise(Date.now());

    // Generate Fibonacci lattice with initial noise
    for (let i = 0; i < total; i++) {
        let theta = acos(1 - 2 * i / total);
        let phi = PI * (1 + Math.sqrt(5)) * i;

        points.push(createVector(0, 0, 0)); // Placeholder, will be updated in draw()
    }
}

function draw() {
    background(0);

    // Animate the noise
    uOff += 0.01;

    // Draw the rotating Fibonacci sphere
    push();
    rotateY(angle);
    rotateX(angle * 0.5);

    stroke(255);
    strokeWeight(3);
    noFill();

    for (let i = 0; i < total; i++) {
        let theta = acos(1 - 2 * i / total);
        let phi = PI * (1 + Math.sqrt(5)) * i;

        // Apply noise dynamically
        let noi = (noise.noise4D(
            sin(theta) * noiScl,
            cos(phi) * noiScl,
            sin(phi) * noiScl,
            uOff
        ) + 1) / 2;

        let x = sin(theta) * cos(phi) * noi;
        let y = sin(theta) * sin(phi) * noi;
        let z = cos(theta) * noi;

        // Update points
        points[i].set(x * r, y * r, z * r);

        point(points[i].x, points[i].y, points[i].z);
    }
    pop();

    // Draw hand keypoints
    if (hands.length > 0) {
        let hand = hands[0];
        for (let key in hand) {
            let x = map(hand[key].x, 0, video.width, -width / 2, width / 2);
            let y = map(hand[key].y, 0, video.height, -height / 2, height / 2);

            push();
            translate(x, y, 0);
            fill(0, 255, 0);
            noStroke();
            sphere(5);
            pop();
        }
    }

    angle += 0.01;
}

function gotHands(results) {
    hands = results;
}
