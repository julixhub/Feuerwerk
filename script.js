        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');

        // Fenstergröße anpassen
        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        // Partikel-Listen
        let particles = [];
        let rockets = [];

        /**
         * Hilfsfunktion für Zufallszahlen
         */
        function random(min, max) {
            return Math.random() * (max - min) + min;
        }

        /**
         * Klasse für eine aufsteigende Rakete
         */
        class Rocket {
            constructor() {
                this.x = random(50, canvas.width - 50);
                this.y = canvas.height;
                this.targetY = random(50, canvas.height / 2); // Explosionshöhe
                this.speed = random(5, 10);
                this.color = `hsl(${random(0, 360)}, 100%, 60%)`; // Zufällige Farbe
                this.dead = false;
            }

            update() {
                this.y -= this.speed;
                // Wenn Zielhöhe erreicht, Rakete löschen und Explosion starten
                if (this.y <= this.targetY) {
                    this.dead = true;
                    createExplosion(this.x, this.y, this.color);
                }
            }

            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        /**
         * Klasse für einen einzelnen Explosions-Partikel
         */
        class Particle {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.color = color;
                
                // Explosionsgeschwindigkeit und Winkel
                let angle = Math.random() * Math.PI * 2;
                let velocity = random(1, 10);
                
                this.vx = Math.cos(angle) * velocity;
                this.vy = Math.sin(angle) * velocity;
                
                this.gravity = 0.15; // Schwerkraft zieht Partikel nach unten
                this.alpha = 1;      // Transparenz zum Ausfaden
                this.decay = random(0.01, 0.03); // Wie schnell der Partikel verschwindet
            }

            update() {
                this.vx *= 0.95; // Luftwiderstand
                this.vy *= 0.95;
                this.vy += this.gravity;
                this.x += this.vx;
                this.y += this.vy;
                this.alpha -= this.decay;
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.alpha;
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        /**
         * Erstellt eine Gruppe von Partikeln an einer Position
         */
        function createExplosion(x, y, color) {
            const count = 100;
            for (let i = 0; i < count; i++) {
                particles.push(new Particle(x, y, color));
            }
        }

        /**
         * Main Loop: Steuerung der Animation
         */
        function loop() {
            // "Trail-Effekt": Wir füllen den Hintergrund nicht komplett schwarz,
            // sondern mit einer transparenten Schicht, damit Lichter nachziehen.
            ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Zufällig neue Raketen starten
            if (Math.random() < 0.03) {
                rockets.push(new Rocket());
            }

            // Raketen updaten und zeichnen
            rockets.forEach((rocket, index) => {
                rocket.update();
                rocket.draw();
                if (rocket.dead) rockets.splice(index, 1);
            });

            // Partikel updaten und zeichnen
            particles.forEach((particle, index) => {
                particle.update();
                particle.draw();
                if (particle.alpha <= 0) particles.splice(index, 1);
            });

            requestAnimationFrame(loop);
        }

        // Interaktion: Rakete bei Klick
        window.addEventListener('mousedown', (e) => {
            let rocket = new Rocket();
            rocket.x = e.clientX;
            rocket.targetY = e.clientY;
            rockets.push(rocket);
        });

        loop();