let handPose;
let video;
let hands = [];
let points = [];
let displacedPoints = [];

let total = 1000; // points used
let angle = 0; // rotation angle of sphere

let r = 200; // radius
let displacementStrength = 300; // change these < 
let interactionRadius = 450; // to affect the strength of displacement <            
let smooth = 0.1; // lerp effect

function preload() {
    handPose = ml5.handPose({flipped: true});
}

function setup() {
    createCanvas(1200, 700, WEBGL);
    video = createCapture(VIDEO);
    video.size(1200, 700);
    video.hide();
    handPose.detectStart(video, gotHands);

    // Create Fibonacci sphere
    for (let i = 0; i < total; i++) {
        let theta = acos(1 - 2 * i / total);
        let phi = PI * (1 + Math.sqrt(5)) * i;

        let x = sin(theta) * cos(phi);
        let y = sin(theta) * sin(phi);
        let z = cos(theta);
        //original points, the sphere can return back to
        let originalPoint = createVector(x * r, y * r, z * r);
        points.push(originalPoint);
        displacedPoints.push(originalPoint.copy());
    }
}

function draw() {
    background(255);
    
    push();
    rotateY(angle);
    rotateX(angle * 0.5);

    stroke(0);
    strokeWeight(3);
    noFill();

    //noise changes gradually by the frame
    let noiseTime = frameCount * 0.05;

    for (let i = 0; i < points.length; i++) {
        let v = points[i];
        let displaced = displacedPoints[i];

        let targetX = v.x, targetY = v.y, targetZ = v.z;
        let displacement = 0;

        if (hands.length > 0) {
            let hand = hands[0];
            let x = map(hand.index_finger_tip.x, 0, video.width, -width / 2, width / 2);
            let y = map(hand.index_finger_tip.y, 0, video.height, -height / 2, height / 2);
            let z = 0;
            
            let d = dist(v.x, v.y, v.z, x, y, z);

            if (d < interactionRadius) {
                displacement = map(d, 0, interactionRadius, displacementStrength, 0);

                //each x, y and z is affected by noise and 
                //multiplying by 2 - 1 ensures perlin noise 
                //returns values between that
                let noiseX = noise(v.x * 0.02, v.y * 0.02, noiseTime) * 2 - 1;
                let noiseY = noise(v.y * 0.02, v.z * 0.02, noiseTime) * 2 - 1;
                let noiseZ = noise(v.z * 0.02, v.x * 0.02, noiseTime) * 2 - 1;
                //is hand is at the spheres center, noise is at its max effect (1.5)
                let noiseFactor = map(d, 0, interactionRadius, 1.5, 0);
                displacement *= noiseFactor;

                targetX = v.x + (v.x / r) * displacement * noiseX;
                targetY = v.y + (v.y / r) * displacement * noiseY;
                targetZ = v.z + (v.z / r) * displacement * noiseZ;
            }
        }

        displaced.x = lerp(displaced.x, targetX, smooth);
        displaced.y = lerp(displaced.y, targetY, smooth);
        displaced.z = lerp(displaced.z, targetZ, smooth);

        // if no hands detected, returns to original points
        if (hands.length === 0) {
            displaced.x = lerp(displaced.x, v.x, smooth);
            displaced.y = lerp(displaced.y, v.y, smooth);
            displaced.z = lerp(displaced.z, v.z, smooth);
        }
        point(displaced.x, displaced.y, displaced.z);
    }
    pop();

    // Draw hand keypoints for reference
    if (hands.length > 0) {
        let hand = hands[0];
        document.getElementById('showHands').style.opacity = 0;
        for (let key in hand) {
            //mapping keypoints of hand and adding adjustments for webGL
            let x = map(hand[key].x, 0, video.width, -width / 2, width / 2);
            let y = map(hand[key].y, 0, video.height, -height / 2, height / 2);

            push();
            translate(x, y, 0);
            fill(0, 255, 0);
            noStroke();
            sphere(5);
            pop();
        }
    } else {
        document.getElementById('showHands').style.opacity = 1;
    }

    angle += 0.01;
}

function gotHands(results) {
    hands = results;
}
