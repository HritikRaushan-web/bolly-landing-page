// Three.js Interactive 3D Product Experience
// Brand: bolly - clarify shampoo

class BottleViewer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;

    // 3D Objects
    this.bottleGroup = null;
    this.bottleBody = null;
    this.labelMesh = null;

    // Animation & Interaction State
    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    this.isHovered = false;

    // Rotations (target and current for smooth inertia)
    this.targetRotationY = -0.3; // Default angle slightly rotated to show label
    this.currentRotationY = -0.3;
    this.targetRotationX = 0.2;  // Small tilt towards camera
    this.currentRotationX = 0.2;

    // Inertia & drag dampening coefficients
    this.rotationDamping = 0.08;
    this.dragSensitivity = 0.007;

    // Passive float/rotation state
    this.time = 0;
    this.lastTime = 0;
    this.idleTime = 0;
    this.autoRotateSpeed = 0.006;

    this.init();
  }

  init() {
    this.setupScene();
    this.setupCamera();
    this.setupRenderer();
    this.setupLights();

    // Generate label texture & model
    const labelTexture = this.createLabelTexture();
    this.buildBottle(labelTexture);
    this.setupShadowPlane();

    // Event listeners
    this.setupEvents();

    // Start loop
    this.animate(0);
  }

  setupScene() {
    this.scene = new THREE.Scene();
    // Soft fog to blend background shadow plane
    this.scene.fog = new THREE.FogExp2(0xf7f6f9, 0.12);
  }

  setupCamera() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    // Field of view, aspect, near, far plane
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    // Position camera far enough to view the bottle beautifully
    this.camera.position.set(0, 0.2, 5.5);
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true, // transparent background to overlay HTML gradient
      powerPreference: "high-performance"
    });

    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Realistic shading options
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    // Append to DOM
    this.container.appendChild(this.renderer.domElement);
  }

  setupLights() {
    // 1. Ambient Light for general exposure
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    // 2. Main Key Light (Directional, casts shadows)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(5, 6, 4);
    keyLight.castShadow = true;

    // Configure shadow maps
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    // 3. Fill Light (Soft light from the left)
    const fillLight = new THREE.DirectionalLight(0xf2e8ff, 0.6);
    fillLight.position.set(-5, 2, 2);
    this.scene.add(fillLight);

    // 4. Back / Rim Light (Creates a beautiful glowing edge highlight)
    const rimLight = new THREE.DirectionalLight(0x7b58c7, 1.4);
    rimLight.position.set(-3, 3, -4);
    this.scene.add(rimLight);

    // 5. Soft bounce light from below
    const bounceLight = new THREE.DirectionalLight(0xd2f53c, 0.25);
    bounceLight.position.set(0, -4, 2);
    this.scene.add(bounceLight);

    // 6. Point Light for high gloss reflection highlights on the bottle
    const highlightLight = new THREE.PointLight(0xffffff, 0.8, 10);
    highlightLight.position.set(2.5, 0.5, 3);
    this.scene.add(highlightLight);
  }

  createLabelTexture() {
    // Draw high-resolution label texture
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Fill background with brand deep purple
    ctx.fillStyle = '#5c35b6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw top branding
    ctx.fillStyle = '#ffffff';

    // LOGO: 'bolly'
    ctx.font = '800 135px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('bolly', canvas.width / 2, 380);

    // SUB-LOGO: 'clarify' (Italic elegant Serif)
    ctx.font = 'italic 500 52px "Playfair Display", serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('clarify', canvas.width / 2, 490);

    // PRODUCT TYPE: 'shampoo / for flakes'
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';

    // Draw text with letter-spacing (manually simulated)
    const subtext = 'SHAMPOO';
    this.drawSpacedText(ctx, subtext, canvas.width / 2, 570, 6);

    // DESCRIPTION
    ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    this.drawSpacedText(ctx, 'FOR DANDRUFF-FREE HAIR', canvas.width / 2, 620, 2);

    // VOLUME DETAILS
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.drawSpacedText(ctx, '250 ML e 8.4 FL. OZ.', canvas.width / 2, 780, 4);

    // Create texture
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }

  drawSpacedText(ctx, text, x, y, spacing) {
    let characters = text.split('');
    let totalWidth = 0;

    ctx.save();
    // Calculate total width first
    for (let i = 0; i < characters.length; i++) {
      totalWidth += ctx.measureText(characters[i]).width + (i < characters.length - 1 ? spacing : 0);
    }

    let currentX = x - totalWidth / 2;
    for (let i = 0; i < characters.length; i++) {
      ctx.fillText(characters[i], currentX, y);
      currentX += ctx.measureText(characters[i]).width + spacing;
    }
    ctx.restore();
  }

  buildBottle(labelTexture) {
    this.bottleGroup = new THREE.Group();

    // ----------------------------------------------------
    // 1. Bottle Body Geometry (Lathe for organic curves)
    // ----------------------------------------------------
    const points = [];
    // Bottom flat center
    points.push(new THREE.Vector2(0, -1.7));
    // Bottom curve transition
    points.push(new THREE.Vector2(0.65, -1.7));
    points.push(new THREE.Vector2(0.79, -1.63));
    points.push(new THREE.Vector2(0.80, -1.55));

    // Cylindrical Body Wall (slight taper upwards)
    const bodySegments = 10;
    for (let i = 0; i <= bodySegments; i++) {
      const t = i / bodySegments;
      const y = -1.5 + t * 2.1; // height from -1.5 to 0.6
      // radius tapers slightly from 0.81 down to 0.79
      const r = 0.81 - t * 0.02;
      points.push(new THREE.Vector2(r, y));
    }

    // Rounded Shoulder
    const shoulderSegments = 12;
    const startY = 0.6;
    const endY = 1.15;
    const startR = 0.79;
    const endR = 0.28;

    for (let i = 0; i <= shoulderSegments; i++) {
      const t = i / shoulderSegments;
      // Smooth sinusoidal transition for the curve
      const angle = t * Math.PI / 2;
      const r = startR - (startR - endR) * Math.sin(angle);
      const y = startY + (endY - startY) * (1 - Math.cos(angle));
      points.push(new THREE.Vector2(r, y));
    }

    // Neck (narrow tube)
    points.push(new THREE.Vector2(0.28, 1.15));
    points.push(new THREE.Vector2(0.28, 1.4));

    // Neck Cap Lip
    points.push(new THREE.Vector2(0.31, 1.42));
    points.push(new THREE.Vector2(0.31, 1.46));
    points.push(new THREE.Vector2(0, 1.46));

    const latheGeometry = new THREE.LatheGeometry(points, 64);

    // Premium Bottle Material
    const bottleMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x4f26a1, // Deep violet purple base
      roughness: 0.18,
      metalness: 0.05,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
      transmission: 0.15, // Slight transparency / subsurface scattering feel
      thickness: 0.5,
      specularIntensity: 0.8
    });

    this.bottleBody = new THREE.Mesh(latheGeometry, bottleMaterial);
    this.bottleBody.castShadow = true;
    this.bottleBody.receiveShadow = true;
    this.bottleGroup.add(this.bottleBody);

    // ----------------------------------------------------
    // 2. Separate Label Mesh (Prevents texture distortion)
    // ----------------------------------------------------
    // Create a cylinder that exactly overlays the cylindrical part of the bottle
    // Label wraps from y=-1.1 to y=0.4
    const labelHeight = 1.4;
    const labelRadiusTop = 0.803; // Tiny bit larger than body to prevent Z-fighting
    const labelRadiusBottom = 0.813;

    const labelGeometry = new THREE.CylinderGeometry(
      labelRadiusTop,
      labelRadiusBottom,
      labelHeight,
      64,
      1,
      true, // Open-ended cylinder
      -Math.PI * 0.7, // Wrap angle (centered around front)
      Math.PI * 1.4   // Arc coverage (doesn't meet at the back, just like a real label!)
    );

    const labelMaterial = new THREE.MeshPhysicalMaterial({
      map: labelTexture,
      roughness: 0.28, // Satin finish paper
      metalness: 0.02,
      clearcoat: 0.05,
      clearcoatRoughness: 0.2,
      side: THREE.DoubleSide
    });

    this.labelMesh = new THREE.Mesh(labelGeometry, labelMaterial);
    this.labelMesh.position.y = -0.35; // Center of label matching the body math
    this.labelMesh.rotation.y = Math.PI; // Face forward
    this.labelMesh.castShadow = true;
    this.labelMesh.receiveShadow = true;
    this.bottleGroup.add(this.labelMesh);

    // ----------------------------------------------------
    // 3. Pump Cap Collar
    // ----------------------------------------------------
    const capCollarGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.18, 32);
    const whitePlasticMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.0,
      clearcoat: 0.1
    });

    const capCollar = new THREE.Mesh(capCollarGeo, whitePlasticMaterial);
    capCollar.position.y = 1.47;
    capCollar.castShadow = true;
    capCollar.receiveShadow = true;
    this.bottleGroup.add(capCollar);

    // ----------------------------------------------------
    // 4. Pump Spout Head
    // ----------------------------------------------------
    const pumpHeadGroup = new THREE.Group();
    pumpHeadGroup.position.y = 1.56;

    // Vertical stem insert
    const stemGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16);
    const stem = new THREE.Mesh(stemGeo, whitePlasticMaterial);
    stem.position.y = 0.05;
    pumpHeadGroup.add(stem);

    // Core head block (curved cylinder)
    const headBlockGeo = new THREE.CylinderGeometry(0.27, 0.25, 0.26, 32);
    const headBlock = new THREE.Mesh(headBlockGeo, whitePlasticMaterial);
    headBlock.position.y = 0.23;
    headBlock.castShadow = true;
    headBlock.receiveShadow = true;
    pumpHeadGroup.add(headBlock);

    // Spout nozzle extending horizontally
    // A stretched, slightly tapered cylinder rotated horizontally
    const nozzleLength = 0.5;
    const nozzleGeo = new THREE.CylinderGeometry(0.07, 0.11, nozzleLength, 16);
    nozzleGeo.rotateZ(Math.PI / 2); // Lay horizontal along X axis

    const nozzle = new THREE.Mesh(nozzleGeo, whitePlasticMaterial);
    // Position extending to the left (same as reference design)
    nozzle.position.set(-0.25, 0.27, 0);
    nozzle.castShadow = true;
    nozzle.receiveShadow = true;
    pumpHeadGroup.add(nozzle);

    // Add small nozzle tip curve
    const tipGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16);
    const tip = new THREE.Mesh(tipGeo, whitePlasticMaterial);
    tip.position.set(-0.5, 0.23, 0);
    pumpHeadGroup.add(tip);

    this.bottleGroup.add(pumpHeadGroup);

    // Add entire bottle group to scene
    this.scene.add(this.bottleGroup);

    // Tilt the entire bottle group slightly down and right to match reference photo
    this.bottleGroup.rotation.z = -0.15; // 3D Tilt
  }

  setupShadowPlane() {
    // Soft drop shadow plane under the bottle
    const shadowGeo = new THREE.PlaneGeometry(8, 8);
    const shadowMat = new THREE.ShadowMaterial({
      opacity: 0.18 // subtle shadow
    });

    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2; // Flat horizontal
    shadowPlane.position.y = -2.1; // Placed underneath the bottle
    shadowPlane.receiveShadow = true;

    this.scene.add(shadowPlane);
  }

  setupEvents() {
    const onPointerDown = (e) => {
      this.isDragging = true;
      this.idleTime = 0;

      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      this.previousMousePosition = { x: clientX, y: clientY };
      document.body.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (!this.isDragging) return;

      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - this.previousMousePosition.x;
      const deltaY = clientY - this.previousMousePosition.y;

      // Update target rotations based on drag offsets
      this.targetRotationY += deltaX * this.dragSensitivity;
      // Clamp vertical tilt to prevent looking from directly top or bottom
      this.targetRotationX = Math.max(-0.4, Math.min(0.6, this.targetRotationX + deltaY * this.dragSensitivity));

      this.previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      this.isDragging = false;
      document.body.style.cursor = '';
    };

    // Mouse Events
    this.container.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    // Touch Events for Mobile support
    this.container.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // Prevent default touch scrolling inside canvas container to ensure smooth rotation
    this.container.addEventListener('touchmove', (e) => {
      if (this.isDragging) e.preventDefault();
    }, { passive: false });

    // Hover / Enter / Leave Events
    this.container.addEventListener('mouseenter', () => {
      this.isHovered = true;
    });
    this.container.addEventListener('mouseleave', () => {
      this.isHovered = false;
      this.isDragging = false;
      document.body.style.cursor = '';
    });

    // Touch equivalent for hover
    this.container.addEventListener('touchstart', () => {
      this.isHovered = true;
    }, { passive: true });
    this.container.addEventListener('touchend', () => {
      this.isHovered = false;
    });

    // Handle Window Resizing
    window.addEventListener('resize', () => this.onWindowResize());
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
  }

  animate(timestamp) {
    requestAnimationFrame((t) => this.animate(t));

    // Calculate delta time
    if (!this.lastTime) this.lastTime = timestamp;
    const delta = (timestamp - this.lastTime) * 0.001;
    this.lastTime = timestamp;

    this.time += delta;

    // Inertia rotation damping: smoothly interpolate current rotation towards target rotation
    this.currentRotationY += (this.targetRotationY - this.currentRotationY) * this.rotationDamping;
    this.currentRotationX += (this.targetRotationX - this.currentRotationX) * this.rotationDamping;

    if (this.bottleGroup) {
      // Apply rotations
      this.bottleGroup.rotation.y = this.currentRotationY;
      this.bottleGroup.rotation.x = this.currentRotationX;

      // Floating/Bobbing animation + Passive spin when idle
      if (!this.isDragging) {
        if (this.isHovered) {
          // Slow passive rotation when hovered
          this.targetRotationY += this.autoRotateSpeed;

          // Gentle vertical bobbing when hovered
          const bobOffset = Math.sin(this.time * 1.6) * 0.12;
          // Subtle breathing tilt oscillation when hovered
          const tiltOffset = Math.sin(this.time * 1.0) * 0.03;

          this.bottleGroup.position.y = THREE.MathUtils.lerp(this.bottleGroup.position.y, bobOffset, 0.05);
          this.bottleGroup.rotation.z = THREE.MathUtils.lerp(this.bottleGroup.rotation.z, -0.15 + tiltOffset, 0.05);
        } else {
          // Return bottle to vertical center and default tilt when NOT hovered
          this.bottleGroup.position.y = THREE.MathUtils.lerp(this.bottleGroup.position.y, 0, 0.05);
          this.bottleGroup.rotation.z = THREE.MathUtils.lerp(this.bottleGroup.rotation.z, -0.15, 0.05);
        }
      } else {
        // Return bottle to vertical center immediately when dragging
        this.bottleGroup.position.y = THREE.MathUtils.lerp(this.bottleGroup.position.y, 0, 0.1);
      }
    }

    // Render scene
    this.renderer.render(this.scene, this.camera);
  }
}

// Instantiate viewer on load
window.addEventListener('DOMContentLoaded', () => {
  new BottleViewer('canvas-container');

  // Quick dynamic button feedback
  const ctaBtn = document.getElementById('shop-cta');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', (e) => {
      e.preventDefault();
      ctaBtn.style.transform = 'scale(0.95)';
      setTimeout(() => {
        ctaBtn.style.transform = '';
      }, 150);
    });
  }
});
