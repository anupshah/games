import * as THREE from 'three';

function texture(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  draw(canvas.getContext('2d'));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

const glowTexture = pale => texture(ctx => {
  const light = ctx.createRadialGradient(64,64,0,64,64,64);
  light.addColorStop(0,'#fffde4');
  light.addColorStop(.42,pale ? '#fffcd6' : '#fff37e');
  light.addColorStop(.66,pale ? '#fff298a0' : '#ffc400a0');
  light.addColorStop(1,pale ? '#ffed8800' : '#ffb00000');
  ctx.fillStyle = light;
  ctx.fillRect(0,0,128,128);
});
const glow = glowTexture(false);
const softGlow = glowTexture(true);
const star = texture(ctx => {
  ctx.fillStyle = '#fffbd1';
  ctx.strokeStyle = '#ffbf00';
  ctx.lineWidth = 6;
  ctx.moveTo(64,3);
  for (let i=0;i<4;i++) {
    ctx.quadraticCurveTo(70,58,125,64);
    ctx.translate(128,0);
    ctx.rotate(Math.PI/2);
  }
  ctx.stroke();
  ctx.fill();
});

function sprite(parent, map, size) {
  const item = new THREE.Sprite(new THREE.SpriteMaterial({map, depthWrite:false}));
  item.scale.setScalar(size);
  parent.add(item);
  return item;
}

export function aura(parent, size) {
  const group = new THREE.Group();
  parent.add(group);
  const light = sprite(group,glow,1);
  light.position.z = -.12;
  const sparks = Array.from({length:7}, () => sprite(group,star,.12));
  let soft;
  return (x, y, time, reduced, { urgent = false, intensity = 1, pale = 0, beat = 0 } = {}) => {
    group.position.set(x,y,0);
    const t = reduced ? 0 : time;
    group.scale.setScalar(size*(1 + .2*beat));
    const opacity = pale ? .77 + .21*beat : .83 + (urgent ? .16 : .07)*Math.sin(t*(urgent ? 9 : 4));
    light.material.opacity = intensity*opacity*(1-pale);
    if (pale && !soft) {
      soft = sprite(group,softGlow,1);
      soft.position.z = -.13;
    }
    if (soft) {
      soft.visible = pale > 0;
      soft.material.opacity = pale*opacity;
    }
    sparks.forEach((spark,i) => {
      spark.material.opacity = intensity;
      const a = i*2.4 + t*.65;
      const r = .34 + .055*Math.sin(t*2+i);
      spark.position.set(r*Math.cos(a),r*Math.sin(a),.07);
      spark.scale.setScalar(.092+.04*Math.sin(t*5+i*3));
    });
  };
}

export function rewards(parent) {
  const maps = new Map();
  const pool = [];
  let side = 1;
  return {
    show(value,x,y) {
      if (!maps.has(value)) maps.set(value,texture(ctx => {
        ctx.font = '900 82px system-ui';
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 12;
        ctx.strokeStyle = '#703508';
        ctx.fillStyle = '#fff67d';
        ctx.strokeText('+'+value,64,94);
        ctx.fillText('+'+value,64,94);
      }));
      let label = pool.find(item => !item.visible);
      if (!label) {
        label = sprite(parent,maps.get(value),.83);
        pool.push(label);
      }
      label.material.map = maps.get(value);
      label.material.opacity = 1;
      label.position.set(x+side*.98,y+1.23,.4);
      side *= -1;
      label.visible = true;
    },
    update(dt) {
      for (const label of pool) {
        if (!label.visible) continue;
        label.position.y += dt*3.1;
        label.material.opacity -= dt*1.95;
        label.visible = label.material.opacity > 0;
      }
    },
    clear() { for (const label of pool) label.visible = false; }
  };
}
