let handPose;
let video;
let hands = [];
let radius = 24;
let edge = 100;
let handTip = {};
let inner = edge + radius;

let snowflakes = [];

function preload() {
    handPose = ml5.handPose({ flipped: true });
}

function mousePressed() {
    console.log(hands);
}

function setup() {
    createCanvas(720, 400);
    video = createCapture(VIDEO);
    video.size(720, 400);
    video.hide();  // Hide the video element

    handPose.detectStart(video, gotHands);
    ellipseMode(RADIUS);
    rectMode(CORNERS);
    angleMode(DEGREES);

    for (let i = 0; i < 50; i++) {
        snowflakes.push(new Snowflake());
    }
}

function draw() {
    background(255); // Black background

    let currentTime = frameCount / 60;
    for (let flake of snowflakes) {
        flake.update(currentTime);
        flake.display();
    }

    stroke(255);
    noFill();
    rect(edge, edge, width - edge, height - edge);

    // Draw hand keypoints
    if (hands.length > 0) {
        let hand = hands[0];

        for (let keypoint in hand) {
            let { x, y } = hand[keypoint];
            fill(0, 255, 0); // Green color for keypoints
            noStroke();
            ellipse(x, y, 5); // Draw small circle at each keypoint
        }

        // Draw fingertip circle
        let hand_fingertipx = hand.index_finger_tip.x;
        let hand_fingertipy = hand.index_finger_tip.y;
        handTip = { hand_fingertipx, hand_fingertipy };

        let circleX = constrain(handTip.hand_fingertipx, inner, width - inner);
        let circleY = constrain(handTip.hand_fingertipy, inner, height - inner);
        fill(255, 0 ,0);
        circle(circleX, circleY, radius);
    }
}

// Creating snowflake 
class Snowflake {
    constructor() {
        this.posX = random(inner, width - inner);
        this.posY = random(-50, height - inner);
        this.vx = 0;
        this.vy = random(1, 3);
        this.size = random(2, 5);
    }

    update() {
        let attractionStrength = 0.05;
        let damping = 0.92;
        let maxSpeed = 3;

        if (handTip) {
            let dx = handTip.hand_fingertipx - this.posX;
            let dy = handTip.hand_fingertipy - this.posY;
            let dist = sqrt(dx * dx + dy * dy);

            if (dist < 100) {
                let force = constrain(200 / (dist * dist + 10), 0, 0.5);
                this.vx += force * dx * attractionStrength;
                this.vy += force * dy * attractionStrength;
            }
        }

        this.vx *= damping;
        this.vy = constrain(this.vy * damping + 0.1, -maxSpeed, maxSpeed);
        this.posX += this.vx;
        this.posY += this.vy;

        if (this.posY > height) {
            this.posX = random(inner, width - inner);
            this.posY = random(-50, height - inner);
            this.vx = 0;
            this.vy = random(1, 3);
            this.size = random(2, 5);
        }
    }

    display() {
        fill(0);
        noStroke();
        ellipse(this.posX, this.posY, this.size);
    }
}

function gotHands(results) {
    hands = results;
}
