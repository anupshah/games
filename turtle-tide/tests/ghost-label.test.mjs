import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// The label only needs a point that can be moved into the camera's view.
registerHooks({resolve: (name, context, next) => name !== 'three' ? next(name, context) : {shortCircuit: true, url: 'data:text/javascript,'+encodeURIComponent(`
  export class Vector3 { set(x, y, z) { [this.x, this.y, this.z] = [x, y, z]; return this; } applyMatrix4(view) { return this.set(...view(this.x, this.y, this.z)); } }`)}});
const {ghostLabel, stays} = await import('../screen/ghost-label.js');

const size = {width: 190, height: 84};
function page(width, height) {
  const words = {offsetWidth: size.width, offsetHeight: size.height, style: {}, textContent: ''}, line = {style: {}};
  const element = {hidden: true, style: {}, querySelector: name => name === 'p' ? words : line};
  const pill = {getBoundingClientRect: () => ({left: width-240, right: width-10, top: 70, bottom: 130, width: 230})};
  Object.assign(globalThis, {innerWidth: width, innerHeight: height,
    document: {getElementById: id => id === 'rival' ? element : id === 'ride' ? pill : null, querySelector: () => ({getBoundingClientRect: () => ({bottom: 60})})}});
  // The camera is 2 m up and looks straight ahead.
  const draw = ghostLabel({matrixWorldInverse: (x, y, z) => [x, y+1, z], projectionMatrix: {elements: {5: 1.7}}});
  return {element, words, line, draw};
}

const body = {x: 0, y: -3, z: -4};
const other = (x, ahead, depth = 3, shown = 1) => ({x, z: -ahead, depth, shown});
const at = words => words.style.translate.split('px').slice(0, 2).map(Number);

test('the words come up with the other turtle, hide with it, and count the time they were in view', () => {
  const {element, words, draw} = page(390, 844);
  const run = (turtle, seconds) => {
    let told = false;
    for (let i = 0; i < Math.round(seconds*60); i++) told = draw(turtle, body, false, 1/60);
    return told;
  };
  assert.equal(run(other(0, 9, 3, .4), 2), false);
  assert.ok(element.hidden, 'up for a turtle that can hardly be seen');
  assert.equal(run(other(0, 9), stays/2), false);
  assert.ok(!element.hidden && /best ride/.test(words.textContent));
  assert.equal(run(null, 1), false);
  assert.ok(element.hidden);
  assert.equal(run(other(0, -9), stays), false, 'behind the camera');
  assert.ok(element.hidden);
  assert.equal(run(other(0, 9), stays/2-.3), false);
  assert.equal(run(other(0, 9), 1), true);
});

test('the box stays on the screen, beside the other turtle and clear of yours, upright and on its side', () => {
  for (const [width, height] of [[390, 844], [844, 390]]) for (const x of [-1, 0, 1]) for (const [ahead, depth] of [[6, 3], [9, 2], [9, 5], [20, 3]]) {
    const {words, line, draw} = page(width, height), turtle = other(x, ahead, depth);
    for (let i = 0; i < 30; i++) draw(turtle, body, false, 1/60);
    const [left, top] = at(words), where = `${width}x${height} ${x},${ahead},${depth}: ${left},${top}`;
    assert.ok(left >= 10 && left+size.width <= width-10 && top >= 70 && top+size.height <= height-10, where);
    assert.ok(!(left < width-10 && left+size.width > width-240 && top < 130), 'over the ride bar, '+where);
    const scale = 1.7*height/2/ahead, px = width/2+x*scale, py = height/2-(1-depth)*scale;
    assert.ok(!(px > left && px < left+size.width && py > top && py < top+size.height), 'over the other turtle, '+where);
    const mine = {x: width/2, y: height/2+2*1.7*height/8};
    assert.ok(!(mine.x > left && mine.x < left+size.width && mine.y > top && mine.y < top+size.height), 'over your turtle, '+where);
    assert.ok(Number(/scaleX\(([\d.]+)\)/.exec(line.style.transform)[1]) > 0, 'no line, '+where);
  }
});
