import * as THREE from 'three';

export function createPuffs(scene) {
  const capacity = 48;
  const mesh = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshBasicMaterial(),
    capacity
  );
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);

  const particles = Array.from({ length: capacity }, () => ({}));
  const transform = new THREE.Object3D();
  const dust = new THREE.Color(0xffebbb);
  const gold = new THREE.Color(0xffbd40);
  const cream = new THREE.Color(0xfff4bd);
  let count = 0;

  return {
    emit(x, y, z, pickup = false) {
      for (let i = 0; i < 7 && count < capacity; i++) {
        const angle = (i + Math.random()) * Math.PI * 2 / 7;
        const speed = .85 + Math.random() * .75;
        const particle = particles[count++];
        particle.x = x + Math.cos(angle) * .1;
        particle.y = y;
        particle.z = z + Math.sin(angle) * .1;
        particle.vx = Math.cos(angle) * speed;
        particle.vy = pickup ? .9 + Math.random() : .5 + Math.random() * .6;
        particle.vz = Math.sin(angle) * speed;
        particle.size = .065 + Math.random() * .055;
        particle.life = particle.duration = .32 + Math.random() * .16;
        particle.color = pickup ? (i % 2 ? gold : cream) : dust;
      }
    },
    update(dt, drift) {
      for (let i = 0; i < count;) {
        const particle = particles[i];
        particle.life -= dt;
        if (particle.life <= 0) {
          particles[i] = particles[--count];
          particles[count] = particle;
          continue;
        }
        particle.x += particle.vx * dt;
        particle.y = Math.max(.035, particle.y + particle.vy * dt);
        particle.z += (particle.vz + drift) * dt;
        particle.vy -= 3.7 * dt;
        transform.position.set(particle.x, particle.y, particle.z);
        transform.scale.setScalar(particle.size * particle.life / particle.duration);
        transform.updateMatrix();
        mesh.setMatrixAt(i, transform.matrix);
        mesh.setColorAt(i++, particle.color);
      }
      mesh.count = count;
      if (count) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    },
    clear() {
      mesh.count = count = 0;
    }
  };
}
