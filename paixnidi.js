(function() {
    const w = Math.PI / 180,
        d = 49,
        x = ["px", "nx", "py", "ny", "pz", "nz"],
        b = (p, s) => {
            const h = p * w,
                t = s * w,
                i = [Math.cos(t) * Math.cos(h), Math.cos(t) * Math.sin(h), Math.sin(t)],
                e = [Math.sin(h), -Math.cos(h), 0],
                o = [i[1] * e[2] - i[2] * e[1], i[2] * e[0] - i[0] * e[2], i[0] * e[1] - i[1] * e[0]];
            return [e, o, i]
        },
        M = [b(0, 0), b(180, 0), b(90, 0), b(270, 0), [
                [0, -1, 0],
                [1, 0, 0],
                [0, 0, 1]
            ],
            [
                [0, -1, 0],
                [-1, 0, 0],
                [0, 0, -1]
            ]
        ],
        _ = p => Uint8Array.from(atob(p), s => s.charCodeAt(0)),
        F = "attribute vec3 p;attribute vec2 u;uniform mat4 m;varying vec2 v;varying vec3 w;void main(){v=u;w=p;gl_Position=m*vec4(p,1.);}",
        P = `precision highp float;varying vec2 v;varying vec3 w;uniform sampler2D t;uniform float a,night,dim,ns;uniform vec4 sp[14];uniform vec3 ro;
  void main(){vec4 c=texture2D(t,v);vec3 o=c.rgb;
   if(night>0.){float g=dot(o,vec3(.3,.59,.11));vec3 n=g*vec3(.19,.30,.41)+o*.12;float l=0.;for(int i=0;i<14;i++){if(float(i)>=ns)break;float d=distance(w,sp[i].xyz);l=max(l,1.-smoothstep(sp[i].w*.55,sp[i].w,d));}o=mix(o,mix(n,o*1.04,l),night);}
   if(ro.z>0.&&w.z<.14){float d=distance(w.xy,ro.xy);float q=clamp(d/4.5,0.,1.3);vec3 k=q<.5?mix(vec3(.42,.82,.42),vec3(.93,.83,.3),q*2.):q<1.?mix(vec3(.93,.83,.3),vec3(.95,.45,.2),q*2.-1.):vec3(.72,.12,.14);float r=abs(fract(d*1.5)-.5);float e=.40+.35*(1.-smoothstep(.05,.09,r))*(q<1.?1.:0.);o=mix(o,k,e*ro.z*(1.-smoothstep(.08,.14,w.z)));}
   gl_FragColor=vec4(o*dim,c.a*a);}`;
    class U {
        constructor(s, h, t) {
            this.cv = s, this.S = h, this.url = t;
            const i = {
                    antialias: !1,
                    alpha: !1,
                    powerPreference: "high-performance"
                },
                e = this.g = s.getContext("webgl", i) || s.getContext("experimental-webgl", i);
            if (!e) throw new Error("webgl");
            const o = (n, a) => {
                    const l = e.createShader(n);
                    if (e.shaderSource(l, a), e.compileShader(l), !e.getShaderParameter(l, e.COMPILE_STATUS)) throw new Error(e.getShaderInfoLog(l));
                    return l
                },
                r = this.P = e.createProgram();
            e.attachShader(r, o(e.VERTEX_SHADER, F)), e.attachShader(r, o(e.FRAGMENT_SHADER, P)), e.bindAttribLocation(r, 0, "p"), e.bindAttribLocation(r, 1, "u"), e.linkProgram(r), e.useProgram(r), this.U = {};
            for (const n of ["m", "t", "a", "night", "dim", "ns", "sp", "ro"]) this.U[n] = e.getUniformLocation(r, n);
            e.enableVertexAttribArray(0), e.enableVertexAttribArray(1);
            const c = [];
            this.colt = {};
            for (let n = 0; n < d - 1; n++)
                for (let a = 0; a < d - 1; a++) {
                    const l = n * d + a;
                    c.push(l, l + 1, l + d, l + 1, l + d + 1, l + d)
                }
            this.ib = e.createBuffer(), e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, this.ib), e.bufferData(e.ELEMENT_ARRAY_BUFFER, new Uint16Array(c), e.STATIC_DRAW), this.ni = c.length, this.dyn = e.createBuffer(), this.N = new Map, this.T = new Map, this.yaw = 0, this.pitch = 0, this.roll = 0, this.fov = 74, this.node = null, this.mv = null, this.night = 0, this.spots = [], this.ro = [0, 0, 0], this.quads = [], this.sprites = [], this.window = null, this.ghost = 0, this.onframe = null, this.off = [0, 0, 0], this.cloud = null, this.clear = [.03, .07, .1], this.alive = !0, this.white = this.tex(null), s.addEventListener("webglcontextlost", n => {
                n.preventDefault(), this.lost = !0
            }), s.addEventListener("webglcontextrestored", () => location.reload());
            const f = n => {
                this.alive && requestAnimationFrame(f);
                try {
                    this.frame(n)
                } catch (a) {
                    this.alive = !1, console.error(a)
                }
            };
            requestAnimationFrame(f)
        }
        tex(s, h) {
            if (s && h && s.width > h) {
                const e = document.createElement("canvas");
                e.width = e.height = h, e.getContext("2d").drawImage(s, 0, 0, h, h), s = e
            }
            const t = this.g,
                i = t.createTexture();
            t.bindTexture(t.TEXTURE_2D, i);
            for (const [e, o] of [
                    [t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE],
                    [t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE],
                    [t.TEXTURE_MIN_FILTER, t.LINEAR],
                    [t.TEXTURE_MAG_FILTER, t.LINEAR]
                ]) t.texParameteri(t.TEXTURE_2D, e, o);
            return s ? t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, s) : t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, 1, 1, 0, t.RGBA, t.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])), i
        }
        image(s) {
            return new Promise((h, t) => {
                const i = new Image;
                i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => h(i)), i.onerror = () => t(new Error(s)), i.src = this.url(s)
            })
        }
        texture(s) {
            return this.T.has(s) || this.T.set(s, {
                t: null,
                p: this.image(s).then(h => {
                    const t = this.T.get(s);
                    t && (t.t = this.tex(h))
                })
            }), this.T.get(s)
        }
        load(s) {
            let h = this.N.get(s);
            if (h) return h.used = performance.now(), h.p;
            h = {
                used: performance.now(),
                ok: !1
            }, this.N.set(s, h);
            const t = this.S.nodes[s],
                i = _(t.d),
                e = new Float32Array(6 * d * d * 5);
            let o = 0;
            for (let f = 0; f < 6; f++) {
                const [n, a, l] = M[f];
                for (let u = 0; u < d; u++)
                    for (let g = 0; g < d; g++) {
                        const T = g / (d - 1),
                            A = u / (d - 1),
                            E = 2 * T - 1,
                            v = 2 * A - 1,
                            m = E * n[0] + v * a[0] + l[0],
                            S = E * n[1] + v * a[1] + l[1],
                            y = E * n[2] + v * a[2] + l[2],
                            R = .25 * Math.pow(48, i[f * d * d + u * d + g] / 255) / Math.hypot(m, S, y);
                        e[o++] = t.c[0] + m * R, e[o++] = t.c[1] + S * R, e[o++] = t.c[2] + y * R, e[o++] = T, e[o++] = A
                    }
            }
            const r = this.g;
            h.vb = r.createBuffer(), r.bindBuffer(r.ARRAY_BUFFER, h.vb), r.bufferData(r.ARRAY_BUFFER, e, r.STATIC_DRAW), h.t = [];
            const c = h.q = Math.min(1, this.Q === void 0 ? 1 : this.Q);
            return h.p = Promise.all(x.map((f, n) => this.image(`${s}_${f}.webp`).then(a => {
                h.t[n] = this.tex(a, c ? 0 : 640)
            }))).then(() => {
                h.ok = !0, this.trim(), this.Q === 2 && s === this.node && this.ypsili(s)
            }), h.p.catch(() => this.N.delete(s)), h.p
        }
        poiotita(s) {
            this.Q = s, this.maxr = s ? 2 : 1, this.avg = 16, this.pes = 0;
            for (const [i, e] of [...this.N]) e.ok && i !== this.node && !(this.mv && this.mv.to === i) && this.drop(i, e);
            const h = this.node,
                t = h && this.N.get(h);
            return !t || !t.ok ? Promise.resolve(!1) : s === 2 ? this.ypsili(h) : this.faces(h, t, s)
        }
        drop(s, h) {
            h.gone = !0, h.t.forEach(t => this.g.deleteTexture(t)), this.g.deleteBuffer(h.vb), this.N.delete(s)
        }
        async faces(s, h, t) {
            if (h.q === t) return !0;
            const i = h.job = (h.job || 0) + 1,
                e = (this.yaw % 360 + 360) % 360,
                o = [0, 180, 90, 270],
                r = [0, 1, 2, 3].sort((c, f) => Math.abs((o[c] - e + 540) % 360 - 180) - Math.abs((o[f] - e + 540) % 360 - 180)).concat(4, 5);
            try {
                for (const c of r) {
                    const f = await this.image(`${t===2?"h/":""}${s}_${x[c]}.webp`);
                    if (h.gone || h.job !== i) return !1;
                    const n = h.t[c];
                    h.t[c] = this.tex(f, t ? 0 : 640), this.g.deleteTexture(n), await new Promise(a => setTimeout(a, 40))
                }
            } catch {
                return !1
            }
            return h.q = t, !0
        }
        async ypsili(s) {
            const h = this.N.get(s);
            if (!h || !h.ok || this.Q !== 2) return !1;
            for (const [t, i] of [...this.N]) t !== s && i.ok && (i.q === 2 || i.job) && !(this.mv && this.mv.to === t) && this.drop(t, i);
            return this.faces(s, h, 2)
        }
        col(s) {
            if (!this.colt[s]) {
                const h = document.createElement("canvas");
                h.width = h.height = 2;
                const t = h.getContext("2d");
                t.fillStyle = s, t.fillRect(0, 0, 2, 2), this.colt[s] = this.tex(h)
            }
            return this.colt[s]
        }
        trim() {
            const s = [...this.N].filter(([h, t]) => t.ok && h !== this.node && !(this.mv && this.mv.to === h)).sort((h, t) => h[1].used - t[1].used);
            for (; s.length > 4;) {
                const [h, t] = s.shift();
                this.drop(h, t)
            }
        }
        pos() {
            if (this.eye) return this.eye;
            const s = this.node ? this.S.nodes[this.node].c : [0, 0, 1.5];
            let h = s;
            if (this.mv) {
                const t = this.mv.k,
                    i = this.S.nodes[this.mv.to].c;
                h = [0, 1, 2].map(e => s[e] + (i[e] - s[e]) * t + (e === 2 ? this.mv.arc * Math.sin(Math.PI * t) : 0))
            }
            return [h[0] + this.off[0], h[1] + this.off[1], h[2] + this.off[2]]
        }
        async go(s, h = {}) {
            const t = this.gid = (this.gid || 0) + 1;
            if (await this.load(s), t !== this.gid) return !1;
            if (!this.node || h.cut || document.hidden) return this.node = s, this.mv = null, this.N.get(s).used = performance.now(), this.ypsili(s), !0;
            const i = this.S.nodes[this.node].c,
                e = this.S.nodes[s].c,
                o = Math.hypot(i[0] - e[0], i[1] - e[1], i[2] - e[2]),
                r = h.ms || 480 + o * 260;
            this.mv = {
                to: s,
                k: 0,
                arc: h.arc || 0
            };
            const c = performance.now();
            return new Promise(f => {
                const n = () => {
                    if (t !== this.gid || !this.mv) return f(!1);
                    const a = Math.min(1, (performance.now() - c) / r);
                    if (this.mv.k = a * a * (3 - 2 * a), a < 1) return setTimeout(n, 12);
                    this.node = s, this.mv = null, this.ypsili(s), f(!0)
                };
                n()
            })
        }
        mat() {
            const s = this.cv.width,
                h = this.cv.height,
                t = s / h,
                i = 1 / Math.tan((t > 1.05 ? 2 * Math.atan(Math.tan(this.fov * w / 2) / Math.max(t, 1.35)) : (this.fovP || 66) * w) / 2),
                [e, o, r] = b(this.yaw, this.pitch),
                c = Math.cos(this.roll),
                f = Math.sin(this.roll),
                n = [0, 1, 2].map(m => c * e[m] + f * o[m]),
                a = [0, 1, 2].map(m => -f * e[m] + c * o[m]),
                l = this.pos(),
                u = .04,
                g = 40,
                T = (g + u) / (g - u),
                A = -2 * g * u / (g - u),
                E = m => m[0] * l[0] + m[1] * l[1] + m[2] * l[2],
                v = i / t;
            return this.R = n, this.Dn = a, this.F = r, this.fx = v, this.fy = i, this.c = l, new Float32Array([v * n[0], -i * a[0], T * r[0], r[0], v * n[1], -i * a[1], T * r[1], r[1], v * n[2], -i * a[2], T * r[2], r[2], -v * E(n), i * E(a), -T * E(r) + A, -E(r)])
        }
        proj(s) {
            const h = [s[0] - this.c[0], s[1] - this.c[1], s[2] - this.c[2]],
                t = e => e[0] * h[0] + e[1] * h[1] + e[2] * h[2],
                i = t(this.F);
            return i < .05 ? null : [(t(this.R) / i * this.fx + 1) / 2 * this.cv.clientWidth, (t(this.Dn) / i * this.fy + 1) / 2 * this.cv.clientHeight, i]
        }
        ray(s, h) {
            const t = (s / this.cv.clientWidth * 2 - 1) / this.fx,
                i = (h / this.cv.clientHeight * 2 - 1) / this.fy,
                e = [0, 1, 2].map(r => this.F[r] + t * this.R[r] + i * this.Dn[r]),
                o = Math.hypot(...e);
            return e.map(r => r / o)
        }
        drawNode(s, h) {
            const t = this.g,
                i = this.N.get(s);
            if (!(!i || !i.ok)) {
                t.bindBuffer(t.ARRAY_BUFFER, i.vb), t.vertexAttribPointer(0, 3, t.FLOAT, !1, 20, 0), t.vertexAttribPointer(1, 2, t.FLOAT, !1, 20, 12), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, this.ib), t.uniform1f(this.U.a, h);
                for (let e = 0; e < 6; e++) t.vertexAttribPointer(0, 3, t.FLOAT, !1, 20, e * d * d * 20), t.vertexAttribPointer(1, 2, t.FLOAT, !1, 20, e * d * d * 20 + 12), t.bindTexture(t.TEXTURE_2D, i.t[e]), t.drawElements(t.TRIANGLES, this.ni, t.UNSIGNED_SHORT, 0)
            }
        }
        quadv(s, h, t) {
            if (!s.length || !h) return;
            const i = this.g,
                e = [];
            for (const o of s) {
                const r = o.uv || [0, 0, 1, 1],
                    c = o.p,
                    f = [
                        [r[0], r[1]],
                        [r[2], r[1]],
                        [r[2], r[3]],
                        [r[0], r[3]]
                    ];
                for (const n of [0, 1, 2, 0, 2, 3]) e.push(...c[n], ...f[n])
            }
            i.bindBuffer(i.ARRAY_BUFFER, this.dyn), i.bufferData(i.ARRAY_BUFFER, new Float32Array(e), i.DYNAMIC_DRAW), i.vertexAttribPointer(0, 3, i.FLOAT, !1, 20, 0), i.vertexAttribPointer(1, 2, i.FLOAT, !1, 20, 12), i.bindTexture(i.TEXTURE_2D, h), i.uniform1f(this.U.a, t), i.drawArrays(i.TRIANGLES, 0, e.length / 5)
        }
        base() {
            const s = this.g;
            s.useProgram(this.P), s.enableVertexAttribArray(0), s.enableVertexAttribArray(1), s.disableVertexAttribArray(2), s.disableVertexAttribArray(3)
        }
        prog(s, h, t, i) {
            const e = this.g,
                o = e.createProgram();
            for (const [c, f] of [
                    [e.VERTEX_SHADER, s],
                    [e.FRAGMENT_SHADER, h]
                ]) {
                const n = e.createShader(c);
                if (e.shaderSource(n, f), e.compileShader(n), !e.getShaderParameter(n, e.COMPILE_STATUS)) throw new Error(e.getShaderInfoLog(n));
                e.attachShader(o, n)
            }
            t.forEach((c, f) => e.bindAttribLocation(o, f, c)), e.linkProgram(o);
            const r = {};
            return i.forEach(c => r[c] = e.getUniformLocation(o, c)), {
                P: o,
                u: r,
                n: t.length
            }
        }
        use(s) {
            const h = this.g;
            h.useProgram(s.P);
            for (let t = 0; t < 4; t++) t < s.n ? h.enableVertexAttribArray(t) : h.disableVertexAttribArray(t);
            h.uniformMatrix4fv(s.u.m, !1, this.M)
        }
        lines(s, h, t, i = .0035) {
            const e = this.c;
            this.quadv(s.map(([o, r, c]) => {
                const f = [r[0] - o[0], r[1] - o[1], r[2] - o[2]],
                    n = [o[0] - e[0], o[1] - e[1], o[2] - e[2]];
                let a = [f[1] * n[2] - f[2] * n[1], f[2] * n[0] - f[0] * n[2], f[0] * n[1] - f[1] * n[0]];
                const l = Math.hypot(...a) || 1,
                    u = (c || 1) * i;
                return a = a.map(g => g / l * u), {
                    p: [
                        [o[0] + a[0], o[1] + a[1], o[2] + a[2]],
                        [r[0] + a[0], r[1] + a[1], r[2] + a[2]],
                        [r[0] - a[0], r[1] - a[1], r[2] - a[2]],
                        [o[0] - a[0], o[1] - a[1], o[2] - a[2]]
                    ]
                }
            }), h, t)
        }
        scene(s, h) {
            const t = this.g,
                i = this.U;
            t.uniform1f(i.dim, s), t.uniform1f(i.night, this.night), t.uniform3fv(i.ro, this.ro);
            const e = new Float32Array(56);
            if (this.spots.slice(-14).forEach((o, r) => e.set(o, r * 4)), t.uniform4fv(i.sp, e), t.uniform1f(i.ns, Math.min(14, this.spots.length)), t.enable(t.DEPTH_TEST), this.mv) {
                this.drawNode(this.node, 1), this.mons(1);
                const o = Math.max(0, Math.min(1, (this.mv.k - .3) / .5));
                t.clear(t.DEPTH_BUFFER_BIT), this.drawNode(this.mv.to, o), o > .5 && this.mons(1)
            } else this.drawNode(this.node, 1), this.mons(1);
            this.extra && h && this.extra(this), t.disable(t.DEPTH_TEST)
        }
        mons() {
            const s = this.T.get("fotos.webp"),
                h = this.quads.filter(e => e.uv);
            if (!s || !s.t || !h.length) return;
            const t = this.g;
            t.uniform1f(this.U.night, 0);
            const i = this.ro[2];
            t.uniform3f(this.U.ro, 0, 0, 0), t.enable(t.POLYGON_OFFSET_FILL), t.polygonOffset(-2, -9e3), this.quadv(h, s.t, .94), t.disable(t.POLYGON_OFFSET_FILL), t.uniform1f(this.U.night, this.night), t.uniform3f(this.U.ro, this.ro[0], this.ro[1], i)
        }
        size() {
            const s = Math.min(window.devicePixelRatio || 1, this.maxr || 2),
                h = Math.round(this.cv.clientWidth * s),
                t = Math.round(this.cv.clientHeight * s);
            h && t && (h !== this.cv.width || t !== this.cv.height) && (this.cv.width = h, this.cv.height = t)
        }
        frame(s) {
            if (this.lost) return;
            const h = s - (this.lt || s),
                t = Math.min(.1, h / 1e3);
            if (this.lt = s, this.onframe && this.onframe(t, s), !this.node && !this.studio) return;
            this.size();
            const i = this.g,
                e = Math.min(window.devicePixelRatio || 1, this.Q === 0 ? 1 : 2);
            h < 250 && !document.hidden && (this.avg = (this.avg || 16) * .95 + h * .05, this.kal = this.avg < 22 ? (this.kal || 0) + h : 0), (this.maxr === void 0 || this.maxr > e) && (this.maxr = e), this.avg > 45 && this.maxr > .7 ? (this.maxr = Math.max(.7, this.maxr * .8), this.avg = 22, this.kal = 0, this.pes = (this.pes || 0) + 1) : this.kal > 4e3 && this.maxr < e && (this.pes || 0) < 4 && (this.maxr = Math.min(e, this.maxr * 1.25), this.kal = 0);
            const o = this.M = this.mat();
            i.viewport(0, 0, this.cv.width, this.cv.height), i.disable(i.SCISSOR_TEST), i.clearColor(...this.clear, 1), i.clear(i.COLOR_BUFFER_BIT | i.DEPTH_BUFFER_BIT), i.enable(i.BLEND), i.blendFunc(i.SRC_ALPHA, i.ONE_MINUS_SRC_ALPHA), i.disable(i.DEPTH_TEST), i.uniformMatrix4fv(this.U.m, !1, o);
            const r = this.window;
            if (this.studio) i.enable(i.DEPTH_TEST), this.studio(this, t, s), this.base(), i.disable(i.DEPTH_TEST);
            else if (r) {
                this.scene(.55, !1);
                const c = this.cv.width / this.cv.clientWidth;
                i.enable(i.SCISSOR_TEST), i.scissor(Math.round(r.x * c), Math.round(this.cv.height - (r.y + r.h) * c), Math.round(r.w * c), Math.round(r.h * c)), i.clear(i.DEPTH_BUFFER_BIT), this.scene(1, !0), i.disable(i.SCISSOR_TEST)
            } else this.scene(1, !0);
            if (this.ghost > .02) {
                const c = this.yaw,
                    f = this.roll;
                this.yaw += 5 * this.ghost * Math.sin(s / 420), this.roll += .06 * this.ghost * Math.sin(s / 600), i.uniformMatrix4fv(this.U.m, !1, this.mat()), !this.studio && this.node && (i.disable(i.DEPTH_TEST), i.uniform1f(this.U.dim, 1), this.drawNode(this.node, .45 * this.ghost)), this.yaw = c, this.roll = f, this.mat()
            }
            this.after && this.after(t, s)
        }
    }
    window.Thea = U, window.b64u = _
})();
(function() {
    const M = [
            [0, .1],
            [.04, .105],
            [.055, .066],
            [.08, .068],
            [.2, .15],
            [.36, .222],
            [.5, .245],
            [.62, .228],
            [.72, .15],
            [.77, .088],
            [.86, .078],
            [.93, .082],
            [.955, .12],
            [.985, .125],
            [1, .112]
        ],
        T = M.length,
        p = [],
        k = [];
    for (let d = 0; d < T - 1; d++) p.push((M[d + 1][1] - M[d][1]) / (M[d + 1][0] - M[d][0]));
    for (let d = 0; d < T; d++) k.push(d === 0 ? p[0] : d === T - 1 ? p[T - 2] : p[d - 1] * p[d] <= 0 ? 0 : 2 * p[d - 1] * p[d] / (p[d - 1] + p[d]));
    const P = d => {
            d = Math.max(0, Math.min(1, d));
            let u = 0;
            for (; u < T - 2 && d > M[u + 1][0];) u++;
            const f = M[u],
                t = M[u + 1],
                n = t[0] - f[0],
                o = (d - f[0]) / n,
                l = o * o,
                i = l * o;
            return f[1] * (2 * i - 3 * l + 1) + k[u] * n * (i - 2 * l + o) + t[1] * (-2 * i + 3 * l) + k[u + 1] * n * (i - l)
        },
        z = 88,
        b = 120;

    function B() {
        const f = document.createElement("canvas");
        f.width = 2048, f.height = 1024;
        const t = f.getContext("2d"),
            n = "#c9703a",
            o = "#1a1513",
            l = "#7c2b24",
            i = e => (1 - e) * 1024;
        t.fillStyle = n, t.fillRect(0, 0, 2048, 1024);
        let c = 7;
        const r = () => (c = c * 16807 % 2147483647) / 2147483647;
        for (let e = 0; e < 2600; e++) {
            t.fillStyle = `rgba(${r()>.5?"255,190,130":"90,40,20"},${.03+r()*.05})`;
            const a = 4 + r() * 26;
            t.beginPath(), t.ellipse(r() * 2048, r() * 1024, a, a * .5, 0, 0, 7), t.fill()
        }
        const s = (e, a, m) => {
            t.fillStyle = m, t.fillRect(0, i(a), 2048, (a - e) * 1024)
        };
        s(0, .062, o), s(.94, 1, o), s(.765, .79, l), t.fillStyle = o;
        for (let e = 0; e < 18; e++) {
            const a = (e + .5) / 18 * 2048,
                m = 2048 / 18 * .36;
            t.beginPath(), t.moveTo(a - m, i(.085)), t.lineTo(a + m, i(.085)), t.lineTo(a, i(.2)), t.fill()
        }
        s(.208, .214, o), s(.222, .232, o), t.strokeStyle = o, t.lineWidth = 9;
        for (let e = 0; e < 26; e++) {
            const a = e / 26 * 2048,
                m = 2048 / 26;
            t.beginPath(), t.arc(a + m * .5, i(.262), m * .26, .3, 5.2), t.stroke(), t.beginPath(), t.moveTo(a, i(.243)), t.quadraticCurveTo(a + m * .1, i(.285), a + m * .5, i(.287)), t.stroke()
        }
        s(.295, .303, o), s(.312, .318, o);
        const h = (e, a, m, g) => {
            t.save(), t.translate(e, a), t.rotate(g), t.scale(m, m), t.fillStyle = o, t.beginPath(), t.moveTo(-112, 14), t.bezierCurveTo(-92, -6, -70, -40, -14, -46), t.bezierCurveTo(-4, -70, 12, -82, 30, -84), t.bezierCurveTo(20, -64, 24, -50, 34, -40), t.bezierCurveTo(70, -26, 92, 2, 112, 34), t.bezierCurveTo(126, 30, 142, 34, 152, 46), t.bezierCurveTo(134, 48, 122, 52, 116, 60), t.bezierCurveTo(118, 74, 112, 88, 100, 98), t.bezierCurveTo(98, 78, 98, 64, 94, 52), t.bezierCurveTo(66, 30, 30, 22, -8, 24), t.bezierCurveTo(-14, 42, -28, 54, -46, 58), t.bezierCurveTo(-42, 44, -42, 34, -44, 26), t.bezierCurveTo(-66, 28, -88, 26, -112, 14), t.fill(), t.strokeStyle = n, t.lineWidth = 3.4, t.beginPath(), t.arc(-66, -8, 7, 0, 7), t.stroke(), t.beginPath(), t.moveTo(-108, 14), t.quadraticCurveTo(-84, 12, -66, 16), t.stroke(), t.beginPath(), t.moveTo(-48, -30), t.quadraticCurveTo(-36, -4, -44, 22), t.stroke(), t.strokeStyle = "#a34032", t.lineWidth = 7, t.beginPath(), t.moveTo(-34, 4), t.quadraticCurveTo(30, -8, 92, 36), t.stroke(), t.restore()
        };
        for (const [e, a, m, g] of [
                [.115, .52, 1, -.14],
                [.245, .46, .92, .1],
                [.2, .61, .78, -.05],
                [.335, .555, .82, .16]
            ]) h(e * 2048, i(a), m, g);
        const v = e => {
            const a = i(.53);
            t.fillStyle = o, t.beginPath(), t.moveTo(e - 128, a + 10), t.bezierCurveTo(e - 74, a - 92, e + 64, a - 92, e + 124, a - 8), t.bezierCurveTo(e + 64, a + 74, e - 60, a + 78, e - 128, a + 10), t.fill();
            for (const [m, g] of [
                    [60, "#efe3cf"],
                    [46, l],
                    [32, o],
                    [11, n]
                ]) t.fillStyle = g, t.beginPath(), t.arc(e, a - 6, m, 0, 7), t.fill();
            t.strokeStyle = o, t.lineWidth = 15, t.lineCap = "round", t.beginPath(), t.moveTo(e - 132, a - 92), t.quadraticCurveTo(e, a - 160, e + 132, a - 88), t.stroke()
        };
        v(.665 * 2048), v(.835 * 2048), t.fillStyle = o, t.beginPath(), t.moveTo(.75 * 2048, i(.6)), t.lineTo(.75 * 2048 - 26, i(.45)), t.lineTo(.75 * 2048 + 26, i(.45)), t.fill();
        for (const e of [0, .5, 1])
            for (let a = -4; a <= 4; a++) t.save(), t.translate(e * 2048, i(.47)), t.rotate(a * .33), t.fillStyle = a % 2 ? l : o, t.beginPath(), t.ellipse(0, -62 + Math.abs(a) * 5, 10, 42 - Math.abs(a) * 4, 0, 0, 7), t.fill(), t.restore();
        s(.685, .692, o);
        for (let e = 0; e < 64; e++) {
            t.fillStyle = e % 2 ? l : o;
            const a = (e + .5) / 64 * 2048;
            t.beginPath(), t.ellipse(a, i(.725), 11, 26, 0, 0, 7), t.fill()
        }
        s(.757, .762, o), t.strokeStyle = o, t.lineWidth = 8;
        for (const e of [0, 1]) {
            t.beginPath();
            for (let a = 0; a <= 96; a++) {
                const m = a / 96 * 2048,
                    g = .865 + (a % 2 ? .035 : -.035) * (e ? -1 : 1);
                a ? t.lineTo(m, i(g)) : t.moveTo(m, i(g))
            }
            t.stroke()
        }
        t.fillStyle = o;
        for (let e = 0; e < 48; e++) t.beginPath(), t.arc((e + .5) / 48 * 2048, i(.865), 7, 0, 7), t.fill();
        s(.812, .82, o), s(.913, .921, o), t.globalAlpha = .16, t.strokeStyle = "#2a1a12", t.lineWidth = 2;
        for (let e = 0; e < 26; e++) {
            let a = r() * 2048,
                m = r() * 1024;
            t.beginPath(), t.moveTo(a, m);
            for (let g = 0; g < 6; g++) a += (r() - .5) * 90, m += (r() - .5) * 60, t.lineTo(a, m);
            t.stroke()
        }
        return t.globalAlpha = 1, f
    }

    function I() {
        const d = [],
            u = [],
            f = [],
            t = [],
            n = (l, i, c) => {
                d.push(...l);
                const r = Math.hypot(...i) || 1;
                u.push(i[0] / r, i[1] / r, i[2] / r), f.push(...c)
            };
        for (let l = 0; l <= z; l++) {
            const i = l / z,
                c = P(i),
                r = (P(i + .004) - P(i - .004)) / (Math.min(1, i + .004) - Math.max(0, i - .004));
            for (let s = 0; s <= b; s++) {
                const h = s / b * 2 * Math.PI,
                    v = Math.cos(h),
                    e = Math.sin(h);
                n([c * v * .46, c * e * .46, i * .46], [v, e, -r], [s / b, 1 - i])
            }
        }
        for (let l = 0; l < z; l++)
            for (let i = 0; i < b; i++) {
                const c = l * (b + 1) + i;
                t.push(c, c + 1, c + b + 1, c + 1, c + b + 2, c + b + 1)
            }
        const o = d.length / 3;
        {
            const l = d.length / 3,
                i = [
                    [1, .112],
                    [.998, .085],
                    [.97, .07],
                    [.9, .066]
                ];
            i.forEach(([c, r], s) => {
                for (let h = 0; h <= b; h++) {
                    const v = h / b * 2 * Math.PI;
                    n([r * Math.cos(v) * .46, r * Math.sin(v) * .46, c * .46], s < 2 ? [-.2 * Math.cos(v), -.2 * Math.sin(v), 1] : [-Math.cos(v), -Math.sin(v), .25], [h / b, .01])
                }
            });
            for (let c = 0; c < i.length - 1; c++)
                for (let r = 0; r < b; r++) {
                    const s = l + c * (b + 1) + r;
                    t.push(s, s + 1, s + b + 1, s + 1, s + b + 2, s + b + 1)
                }
        }
        for (const l of [0, Math.PI]) {
            const i = d.length / 3,
                c = [
                    [.2, .66],
                    [.29, .74],
                    [.235, .9],
                    [.084, .9]
                ],
                r = 26,
                s = 12,
                h = v => [0, 1].map(e => (1 - v) ** 3 * c[0][e] + 3 * v * (1 - v) ** 2 * c[1][e] + 3 * v * v * (1 - v) * c[2][e] + v ** 3 * c[3][e]);
            for (let v = 0; v <= r; v++) {
                const e = v / r,
                    a = h(e),
                    m = h(Math.min(1, e + .01)),
                    g = h(Math.max(0, e - .01)),
                    y = [m[0] - g[0], m[1] - g[1]],
                    q = Math.hypot(...y),
                    C = y[1] / q,
                    W = -y[0] / q;
                for (let F = 0; F <= s; F++) {
                    const A = F / s * 2 * Math.PI,
                        S = .02 * Math.cos(A),
                        _ = .032 * Math.sin(A),
                        E = a[0] + C * S,
                        Q = a[1] + W * S,
                        R = Math.cos(l),
                        w = Math.sin(l);
                    n([(E * R - _ * w) * .46, (E * w + _ * R) * .46, Q * .46], [C * Math.cos(A) * R - Math.sin(A) * w, C * Math.cos(A) * w + Math.sin(A) * R, W * Math.cos(A)], [.5, .005])
                }
            }
            for (let v = 0; v < r; v++)
                for (let e = 0; e < s; e++) {
                    const a = i + v * (s + 1) + e;
                    t.push(a, a + s + 1, a + 1, a + 1, a + s + 1, a + s + 2)
                }
        }
        return {
            P: new Float32Array(d),
            N: new Float32Array(u),
            U: new Float32Array(f),
            I: new Uint16Array(t),
            body: o
        }
    }
    const H = "attribute vec3 p;attribute vec3 n;attribute vec2 u;attribute float q;uniform mat4 m;uniform vec3 o;uniform vec2 s;uniform float jit;varying vec2 v;varying vec3 N,w,l;varying float Q;void main(){v=u;Q=q;l=p;float r=fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);float c=cos(s.y),e=sin(s.y);vec3 a=(p+n*(r-.5)*jit*(1.-smoothstep(.5,.95,q)))*s.x;a=vec3(a.x*c-a.y*e,a.x*e+a.y*c,a.z)+o;N=vec3(n.x*c-n.y*e,n.x*e+n.y*c,n.z);w=a;gl_Position=m*vec4(a,1.);}",
        U = `precision highp float;varying vec2 v;varying vec3 N,w,l;varying float Q;uniform sampler2D t;uniform vec3 eye;uniform float mode,al,heat,cut;float h(vec3 p){return fract(sin(dot(floor(p*260.),vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(N),e=normalize(eye-w);if(dot(n,e)<0.)n=-n;vec3 c=texture2D(t,v).rgb;float q=Q+(h(l)-.5)*.22;if(l.z>cut*.47)discard;
   bool hole=q<.45;if(hole){if(mode<.5)discard;if(mode<1.5){float k=step(.5,fract((l.x+l.y+l.z)*95.));c=mix(vec3(.62,.72,.78),vec3(.74,.82,.86),k);}}
   else if(mode<1.5)c=mix(vec3(dot(c,vec3(.33)))*vec3(1.,.9,.82),c,smoothstep(.45,.8,q));
   float d=max(dot(n,normalize(vec3(.5,-.45,.75))),0.),f=max(dot(n,normalize(vec3(-.7,.5,.3))),0.);vec3 r=reflect(-e,n);float g=(c.r+c.g+c.b)/3.,s=pow(max(dot(r,normalize(vec3(.5,-.45,.75))),0.),38.)*(1.-smoothstep(.1,.5,g));
   vec3 k=c*(.42+.66*d+.22*f)+s*.45;if(heat>0.)k=mix(k,mix(vec3(.93,.22,.35),mix(vec3(.96,.78,.2),vec3(.25,.72,.45),smoothstep(.55,.95,Q)),smoothstep(.2,.55,Q)),heat);gl_FragColor=vec4(k,al);}`,
        N = "attribute vec3 p;attribute vec3 c;attribute float r;uniform mat4 m;uniform vec3 o;uniform float k,z,mode;uniform vec2 s;varying vec3 C;varying float A;void main(){float d=mode<.5?clamp(k*1.7-r*.5-(1.-clamp(p.z/2.8,0.,1.))*.2,0.,1.):step(r,k);float e=1.-pow(1.-d,3.);vec3 q=p;if(mode<.5){float a=r*40.;q+=(1.-e)*vec3(cos(a)*(1.5+2.*r),sin(a)*(1.5+2.*r),-2.6-2.*r);}else{float c0=cos(s.y),e0=sin(s.y);q=q*s.x;q=vec3(q.x*c0-q.y*e0,q.x*e0+q.y*c0,q.z)+o;}C=c;A=mode<.5?smoothstep(0.,.25,d):d;gl_Position=m*vec4(q,1.);gl_PointSize=clamp(z/gl_Position.w,1.,14.);}",
        D = "precision mediump float;varying vec3 C;varying float A;uniform float al;void main(){vec2 d=gl_PointCoord-.5;if(dot(d,d)>.25)discard;gl_FragColor=vec4(C,A*al);}";
    class Y {
        constructor(u) {
            const f = u.g;
            this.V = u, this.H = .46;
            const t = this.M = I();
            this.nv = t.P.length / 3, this.p1 = u.prog(H, U, ["p", "n", "u", "q"], ["m", "o", "s", "t", "eye", "mode", "al", "heat", "jit", "cut"]), this.p2 = u.prog(N, D, ["p", "c", "r"], ["m", "o", "k", "z", "mode", "s", "al"]);
            const n = (r, s = f.ARRAY_BUFFER) => {
                const h = f.createBuffer();
                return f.bindBuffer(s, h), f.bufferData(s, r, f.STATIC_DRAW), h
            };
            this.buf = n, this.b = {
                p: n(t.P),
                n: n(t.N),
                u: n(t.U),
                i: n(t.I, f.ELEMENT_ARRAY_BUFFER)
            }, this.full = n(new Float32Array(this.nv).fill(1)), this.q = new Float32Array(this.nv), this.qb = f.createBuffer(), this.setQ(this.q);
            const o = this.cv = B();
            this.t = u.tex(o);
            const l = o.getContext("2d").getImageData(0, 0, o.width, o.height).data,
                i = new Float32Array(this.nv * 3),
                c = new Float32Array(this.nv);
            for (let r = 0; r < this.nv; r++) {
                const s = Math.min(o.width - 1, t.U[r * 2] * o.width | 0),
                    h = Math.min(o.height - 1, t.U[r * 2 + 1] * o.height | 0),
                    v = (h * o.width + s) * 4;
                for (let a = 0; a < 3; a++) i[r * 3 + a] = l[v + a] / 255 * .95 + .03;
                const e = Math.sin(r * 12.9898) * 43758.5453;
                c[r] = e - Math.floor(e)
            }
            this.pc = n(i), this.pr = n(c), this.ar = new Float32Array(this.nv);
            for (let r = 0; r < t.I.length; r += 3) {
                const [s, h, v] = [0, 1, 2].map(y => t.I[r + y] * 3), e = t.P, a = [e[h] - e[s], e[h + 1] - e[s + 1], e[h + 2] - e[s + 2]], m = [e[v] - e[s], e[v + 1] - e[s + 1], e[v + 2] - e[s + 2]], g = Math.hypot(a[1] * m[2] - a[2] * m[1], a[2] * m[0] - a[0] * m[2], a[0] * m[1] - a[1] * m[0]) / 6;
                for (let y = 0; y < 3; y++) this.ar[t.I[r + y]] += g
            }
            this.inner = r => r >= t.body + 2 * (b + 1) && r < t.body + 4 * (b + 1)
        }
        setQ(u) {
            const f = this.V.g;
            f.bindBuffer(f.ARRAY_BUFFER, this.qb), f.bufferData(f.ARRAY_BUFFER, u, f.DYNAMIC_DRAW)
        }
        draw(u, f = {}) {
            const t = this.V,
                n = t.g,
                o = this.p1,
                l = o.u;
            t.use(o);
            const i = (c, r, s) => {
                n.bindBuffer(n.ARRAY_BUFFER, c), n.vertexAttribPointer(r, s, n.FLOAT, !1, 0, 0)
            };
            i(this.b.p, 0, 3), i(this.b.n, 1, 3), i(this.b.u, 2, 2), i(f.full ? this.full : this.qb, 3, 1), n.uniform3fv(l.o, u), n.uniform2f(l.s, f.scale || 1, f.rot || 0), n.uniform3fv(l.eye, t.c), n.uniform1f(l.mode, f.mode === void 0 ? 2 : f.mode), n.uniform1f(l.al, f.al === void 0 ? 1 : f.al), n.uniform1f(l.heat, f.heat || 0), n.uniform1f(l.jit, f.jit || 0), n.uniform1f(l.cut, f.cut === void 0 ? 9 : f.cut), n.bindTexture(n.TEXTURE_2D, this.t), n.bindBuffer(n.ELEMENT_ARRAY_BUFFER, this.b.i), n.drawElements(n.TRIANGLES, this.M.I.length, n.UNSIGNED_SHORT, 0), t.base()
        }
        points(u, f, t = {}) {
            const n = this.V,
                o = n.g,
                l = this.p2,
                i = l.u;
            n.use(l);
            const c = (r, s, h) => {
                o.bindBuffer(o.ARRAY_BUFFER, r), o.vertexAttribPointer(s, h, o.FLOAT, !1, 0, 0)
            };
            c(t.buf || this.b.p, 0, 3), c(this.pc, 1, 3), c(this.pr, 2, 1), o.uniform3fv(i.o, u), o.uniform2f(i.s, t.scale || 1, t.rot || 0), o.uniform1f(i.k, f), o.uniform1f(i.z, (t.size || .006) * n.cv.height), o.uniform1f(i.mode, 1), o.uniform1f(i.al, t.al === void 0 ? 1 : t.al), o.drawArrays(o.POINTS, 0, this.nv), n.base()
        }
        cam(u) {
            const f = u.az * Math.PI / 180,
                t = u.el * Math.PI / 180,
                n = u.d || .95;
            return [n * Math.cos(t) * Math.cos(f), n * Math.cos(t) * Math.sin(f), .46 * .5 + n * Math.sin(t)]
        }
        sees(u) {
            const f = this.cam(u),
                t = this.M.P,
                n = this.M.N,
                o = new Uint8Array(this.nv);
            for (let l = 0; l < this.nv; l++) {
                const i = l * 3,
                    c = f[0] - t[i],
                    r = f[1] - t[i + 1],
                    s = f[2] - t[i + 2],
                    h = Math.hypot(c, r, s);
                if ((n[i] * c + n[i + 1] * r + n[i + 2] * s) / h < .32) continue;
                let v = 1;
                for (let e = 1; e < 15; e++) {
                    const a = e * .022 * (1 + e * .12) / h,
                        m = (t[i + 2] + s * a) / .46;
                    if (m < 0 || m > 1) break;
                    if (Math.hypot(t[i] + c * a, t[i + 1] + r * a) / .46 < P(m) - .006) {
                        v = 0;
                        break
                    }
                }
                v && !this.inner(l) && (o[l] = 1)
            }
            return o
        }
        overlap(u, f) {
            let t = 0,
                n = 0;
            for (let o = 0; o < this.nv; o++) u[o] && (n += this.ar[o], f[o] && (t += this.ar[o]));
            return n ? t / n : 0
        }
        rebuild(u) {
            const f = u.map(c => {
                    const r = this.cam(c),
                        s = Math.hypot(r[0], r[1], r[2] - .46 * .5);
                    return [r[0] / s, r[1] / s, (r[2] - .23) / s]
                }),
                t = u.length,
                n = u.map((c, r) => u.map((s, h) => {
                    if (r === h) return 0;
                    const v = Math.acos(Math.max(-1, Math.min(1, f[r][0] * f[h][0] + f[r][1] * f[h][1] + f[r][2] * f[h][2]))) * 57.3;
                    return v > 4 && v < 38 ? 1 : 0
                })),
                o = this.q;
            let l = 0,
                i = 0;
            for (let c = 0; c < this.nv; c++) {
                let r = 0;
                for (let s = 0; s < t; s++)
                    if (u[s].s[c]) {
                        for (let h = 0; h < t; h++)
                            if (n[s][h] && u[h].s[c]) {
                                r++;
                                break
                            }
                    } o[c] = r >= 3 ? 1 : r === 2 ? .62 : 0, !this.inner(c) && (i += this.ar[c], l += this.ar[c] * (r >= 3 ? 1 : r === 2 ? .6 : 0))
            }
            return this.setQ(o), l / i
        }
        region() {
            const u = {
                    xeilos: [0, 0],
                    lemos: [0, 0],
                    koilia: [0, 0],
                    vasi: [0, 0]
                },
                f = this.M.P;
            for (let n = 0; n < this.nv; n++) {
                if (this.inner(n)) continue;
                const o = f[n * 3 + 2] / .46,
                    l = o > .93 ? "xeilos" : o > .7 ? "lemos" : o > .2 ? "koilia" : "vasi";
                u[l][1] += this.ar[n], u[l][0] += this.ar[n] * Math.min(1, this.q[n])
            }
            const t = {};
            for (const n in u) t[n] = u[n][0] / u[n][1];
            return t
        }
    }
    class j {
        constructor(u, f) {
            const t = u.g;
            this.V = u, this.n = f.n;
            const n = window.b64u(f.p),
                o = new Int16Array(n.buffer),
                l = new Float32Array(f.n * 3),
                i = window.b64u(f.c),
                c = new Float32Array(f.n * 3),
                r = new Float32Array(f.n);
            for (let h = 0; h < l.length; h++) l[h] = o[h] / 6e3, c[h] = i[h] / 255;
            for (let h = 0; h < f.n; h++) r[h] = Math.random();
            const s = h => {
                const v = t.createBuffer();
                return t.bindBuffer(t.ARRAY_BUFFER, v), t.bufferData(t.ARRAY_BUFFER, h, t.STATIC_DRAW), v
            };
            this.p = s(l), this.c = s(c), this.r = s(r)
        }
        draw(u, f, t = 1, n = .02) {
            const o = this.V,
                l = o.g,
                i = u.p2,
                c = i.u;
            o.use(i), [
                [this.p, 3],
                [this.c, 3],
                [this.r, 1]
            ].forEach(([r, s], h) => {
                l.bindBuffer(l.ARRAY_BUFFER, r), l.vertexAttribPointer(h, s, l.FLOAT, !1, 0, 0)
            }), l.uniform3f(c.o, 0, 0, 0), l.uniform2f(c.s, 1, 0), l.uniform1f(c.k, f), l.uniform1f(c.z, n * o.cv.height), l.uniform1f(c.mode, 0), l.uniform1f(c.al, t), l.drawArrays(l.POINTS, 0, this.n), o.base()
        }
    }
    window.Aggeio = Y, window.Nefos = j
})();
(function() {
    "use strict";
    const c = t => document.querySelector(t),
        L = window.PERIEXOMENO,
        M = window.SKINI,
        x = L.ekthemata,
        P = x.length,
        Ut = L.aggeio,
        Me = (t, e, n) => {
            const o = document.createElement(t);
            return e && (o.className = e), n !== void 0 && (o.innerHTML = n), o
        },
        U = matchMedia("(prefers-reduced-motion: reduce)").matches,
        pt = matchMedia("(pointer: coarse)").matches,
        E = t => new Promise(e => setTimeout(e, t)),
        R = (t, e, n) => Math.max(e, Math.min(n, t)),
        A = Math.PI / 180,
        C = {
            a: M.ex.map(t => t.a),
            b: M.ex.map(t => t.b)
        },
        xt = M.ex.map(t => t.r),
        ut = [{
            n: "Δίπλα στα παράθυρα",
            s: "Παράθυρα",
            p: [-3.7, .6]
        }, {
            n: "Στη μακριά σειρά υπολογιστών",
            s: "Οθόνες",
            p: [.4, 3.3]
        }, {
            n: "Δίπλα στην πόρτα",
            s: "Πόρτα",
            p: [3.5, 1.2]
        }, {
            n: "Στον πάγκο με τους πύργους",
            s: "Πάγκος",
            p: [-2.3, -2.5]
        }],
        cn = 4.5,
        N = [.35, 2.1],
        Mt = .92,
        Qt = {},
        Lt = t => {
            const e = window.EIKONES && window.EIKONES[t];
            if (!e) return "as/" + t;
            if (!Qt[t]) {
                const n = e.indexOf(","),
                    o = window.b64u(e.slice(n + 1));
                Qt[t] = URL.createObjectURL(new Blob([o], {
                    type: e.slice(5, e.indexOf(";"))
                }))
            }
            return Qt[t]
        };
    let s, w, Le;
    try {
        s = new window.Thea(c("#thea"), M, Lt), w = new window.Aggeio(s), Le = new window.Nefos(s, M.nefos)
    } catch (t) {
        console.error(t), c("#titlos").hidden = !0, c("#noGL").hidden = !1;
        return
    }
    const ot = (t, e = "") => `<span class="foto ${e}" style="background-image:url('${Lt(`f/${t}.webp`)}')"></span>`,
        Te = [],
        Zt = [],
        ze = [];
    M.foto.forEach((t, e) => (t.k === "A" ? Te : t.k === "B" ? Zt : ze).push({
        ...t,
        i: e
    }));
    const qe = () => ({
        shots: [],
        lab: x.map(() => null),
        model: null,
        thr: null,
        fr: [],
        ruler: !1,
        trip: 0,
        cov: 0,
        built: !1,
        gap: null,
        src: null,
        prize: -1,
        prov: new Set,
        vis: null,
        dev: {},
        res: null,
        hist: [],
        name: ""
    });
    let l = qe(),
        $ = "titlos",
        ft = !0,
        G = null;
    const         S = t => l.lab[t] === null ? x[t].leei : x[t].epiloges[l.lab[t]],
        Tt = t => l.lab[t] === x[t].sosti;
    let zt;
    const Ae = () => (zt = zt || new(window.AudioContext || window.webkitAudioContext), zt.state === "suspended" && zt.resume(), zt),
        D = (t, e = .08, n = "sine", o = .05, i, a = 0) => {
            if (ft) try {
                const r = Ae(),
                    d = r.createOscillator(),
                    p = r.createGain(),
                    m = r.currentTime + a;
                d.type = n, d.frequency.setValueAtTime(t, m), i && d.frequency.exponentialRampToValueAtTime(i, m + e), p.gain.setValueAtTime(1e-4, m), p.gain.exponentialRampToValueAtTime(o, m + Math.min(.02, e / 4)), p.gain.exponentialRampToValueAtTime(1e-4, m + e), d.connect(p).connect(r.destination), d.start(m), d.stop(m + e + .02)
            } catch {}
        },
        y = {
            shot: () => {
                D(1500, .04, "square", .03), D(900, .05, "square", .03, 0, .055)
            },
            ok: () => {
                D(520, .12), D(780, .2, "sine", .05, 0, .11)
            },
            no: () => D(220, .28, "triangle", .08, 130),
            fly: () => D(150, .6, "sawtooth", .014, 210),
            bang: () => D(90, .35, "square", .12, 40),
            tick: () => D(660, .04, "sine", .03)
        };
    let qt = null;
    const te = t => {
            try {
                if (t && ft && !qt) {
                    const e = Ae(),
                        n = e.createGain(),
                        o = e.createBiquadFilter();
                    o.type = "lowpass", o.frequency.value = 260, o.frequency.linearRampToValueAtTime(1100, e.currentTime + 16), n.gain.value = 1e-4, n.gain.exponentialRampToValueAtTime(.06, e.currentTime + 3), o.connect(n).connect(e.destination);
                    const i = [55, 82.4, 110, 164.8, 220.6, 246.9].map((a, r) => {
                        const d = e.createOscillator();
                        d.type = r % 2 ? "triangle" : "sawtooth", d.frequency.value = a, d.detune.value = (r - 2) * 5;
                        const p = e.createGain();
                        return p.gain.value = r < 3 ? .5 : .18, d.connect(p).connect(o), d.start(), d
                    });
                    qt = {
                        g: n,
                        O: i,
                        c: e
                    }
                } else if (!t && qt) {
                    const {
                        g: e,
                        O: n,
                        c: o
                    } = qt;
                    qt = null, e.gain.cancelScheduledValues(o.currentTime), e.gain.setValueAtTime(Math.max(1e-4, e.gain.value), o.currentTime), e.gain.exponentialRampToValueAtTime(1e-4, o.currentTime + 1.4), n.forEach(i => i.stop(o.currentTime + 1.5))
                }
            } catch {}
        },
        W = M.dim,
        dn = new Int8Array(window.b64u(M.emb).buffer),
        Ee = t => {
            const e = new Float32Array(W);
            let n = 0;
            for (let o = 0; o < W; o++) e[o] = dn[t * W + o], n += e[o] * e[o];
            n = Math.sqrt(n);
            for (let o = 0; o < W; o++) e[o] /= n;
            return e
        },
        Re = (t, e) => {
            const n = new Float32Array(P);
            for (let o = 0; o < P; o++) {
                let i = e.b[o];
                for (let a = 0, r = o * W; a < W; a++) i += e.W[r + a] * t[a];
                n[o] = i
            }
            return n
        },
        Ce = (t, e) => {
            let n = -1e9;
            for (const a of e) n = Math.max(n, t[a]);
            const o = new Float32Array(P);
            let i = 0;
            for (const a of e) o[a] = Math.exp(t[a] - n), i += o[a];
            for (const a of e) o[a] /= i;
            return o
        };

    function He(t) {
        const e = t.map(r => Ee(r.i)),
            n = e.length,
            o = new Float32Array(W),
            i = performance.now();
        e.forEach(r => {
            for (let d = 0; d < W; d++) o[d] += r[d] / n
        }), e.forEach(r => {
            for (let d = 0; d < W; d++) r[d] = (r[d] - o[d]) * 8
        });
        const a = {
            mu: o,
            W: new Float32Array(W * P),
            b: new Float32Array(P),
            cls: [...new Set(t.map(r => r.e))],
            loss: []
        };
        for (let r = 0; r < 150; r++) {
            const d = new Float32Array(W * P),
                p = new Float32Array(P);
            let m = 0;
            for (let u = 0; u < n; u++) {
                const k = Ce(Re(e[u], a), a.cls);
                m -= Math.log(Math.max(1e-6, k[t[u].e])) / n;
                for (const b of a.cls) {
                    const g = (k[b] - (t[u].e === b ? 1 : 0)) / n;
                    p[b] += g;
                    for (let q = 0; q < W; q++) d[b * W + q] += g * e[u][q]
                }
            }
            a.loss.push(m);
            for (let u = 0; u < a.W.length; u++) a.W[u] -= .5 * (d[u] + .003 * a.W[u]);
            for (let u = 0; u < P; u++) a.b[u] -= .5 * p[u]
        }
        return a.ms = performance.now() - i, a
    }
    const jt = t => {
        const e = l.model,
            n = Ee(t);
        for (let a = 0; a < W; a++) n[a] = (n[a] - e.mu[a]) * 8;
        const o = Ce(Re(n, e), e.cls);
        let i = 0;
        for (let a = 1; a < P; a++) o[a] > o[i] && (i = a);
        return {
            c: i,
            p: o,
            q: o[i]
        }
    };

    function je() {
        l.ex = Zt.map(t => ({
            ...t,
            ...jt(t.i)
        })).map(t => ({
            ...t,
            ok: t.c === t.e
        })), l.xx = ze.map(t => ({
            ...t,
            ...jt(t.i)
        }))
    }
    const Ft = t => {
            const e = l.ex.length,
                n = l.xx.length;
            return {
                ok: l.ex.filter(o => o.ok && o.q >= t).length,
                n: e,
                la: l.ex.filter(o => !o.ok && o.q >= t).length,
                x: l.xx.filter(o => o.q >= t).length,
                m: n,
                r: l.ex.filter(o => o.q < t).length + l.xx.filter(o => o.q < t).length
            }
        },
        ee = t => {
            const e = Ft(t);
            return .5 * e.ok / e.n + .5 * (1 - e.x / e.m)
        },
        pn = () => {
            let t = 0;
            for (let e = 0; e <= 1; e += .02) t = Math.max(t, ee(e));
            return t
        },
        at = (t, e = s.pos()) => {
            const n = t[0] - e[0],
                o = t[1] - e[1];
            return [Math.atan2(o, n) / A, Math.atan2(t[2] - e[2], Math.hypot(n, o)) / A]
        },
        T = t => (t + 540) % 360 - 180;
    let H = null;
    const ht = (t, e = 600) => {
        const [n, o] = at(t), i = s.yaw, a = s.pitch, r = T(n - i), d = R(o, -55, 45) - a;
        H = {
            t: 0,
            ms: e,
            f: p => {
                s.yaw = i + r * p, s.pitch = a + d * p
            }
        }
    };
    let j = null,
        At = {},
        Nt = 0,
        J = !1;
    addEventListener("pointerdown", () => Nt = 0, !0);
    const f = {
            az: 200,
            el: 14,
            d: .95,
            zoom: 1,
            to: null
        },
        B = c("#thea");
    B.addEventListener("pointerdown", t => {
        j = {
            x: t.clientX,
            y: t.clientY,
            sx: t.clientX,
            sy: t.clientY,
            t: performance.now()
        };
        try {
            B.setPointerCapture(t.pointerId)
        } catch {}
    }), B.addEventListener("pointermove", t => {
        if (!j) return;
        const e = (innerWidth > innerHeight ? 82 : 58) / B.clientWidth,
            n = t.clientX - j.x,
            o = t.clientY - j.y;
        if (j.x = t.clientX, j.y = t.clientY, Math.hypot(t.clientX - j.sx, t.clientY - j.sy) > 6 && (j.m = !0, H = null), $ === "vr") {
            if (f.lock) return;
            f.to = null, f.az -= n * .42, f.el = R(f.el + o * .28, -8, 52);
            return
        }
        s.yaw += n * e, s.pitch = R(s.pitch + o * e, -72, 60)
    });
    const un = t => {
        j && !j.m && performance.now() - j.t < 500 && fn(t.clientX, t.clientY), j = null
    };
    B.addEventListener("pointerup", un), B.addEventListener("pointercancel", () => j = null);

    function fn(t, e) {
        if (!/ptisi|peripatos/.test($) || s.mv || !c("#karta").hidden) return;
        let n = null;
        for (const o of Q)
            if (o.ring && o.on) {
                const i = s.proj(o.p),
                    a = i && Math.hypot(i[0] - t, (i[1] - e) * .8);
                i && a < 120 && (!n || a < n.d) && (n = {
                    d: a,
                    l: o
                })
            } n && n.l.go()
    }
    const Fe = {
        ArrowLeft: 1,
        KeyA: 1,
        ArrowRight: -1,
        KeyD: -1
    };
    addEventListener("keydown", t => {
        if (!(t.ctrlKey || t.metaKey || t.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || c("#pauseBox").open)) {
            if ($ === "intro" && /^(Escape|Space|Enter)$/.test(t.code)) return t.preventDefault(), wt && wt();
            if (!(!c("#karta").hidden && !/plai/.test(c("#karta").className)))
                if (Fe[t.code]) At[t.code] = Fe[t.code], H = null, t.preventDefault();
                else if (/^(ArrowUp|KeyW)$/.test(t.code)) t.preventDefault(), $ === "vr" ? Wt(1) : t.repeat || Ie();
            else if (/^(ArrowDown|KeyS)$/.test(t.code)) {
                if (t.preventDefault(), $ === "vr") Wt(-1);
                else if (!t.repeat && /ptisi|peripatos/.test($) && !s.mv) {
                    const e = s.yaw;
                    H = {
                        t: 0,
                        ms: 700,
                        f: n => {
                            s.yaw = e + 180 * n
                        }
                    }
                }
            } else t.code === "Space" && c("#kli") && !t.repeat && (t.preventDefault(), c("#kli").click())
        }
    }), addEventListener("keyup", t => delete At[t.code]);
    let mt = !1,
        $t = null,
        ne = !1;
    const hn = t => {
            const e = t.alpha * A,
                n = t.beta * A,
                o = t.gamma * A,
                i = -(Math.cos(e) * Math.sin(o) + Math.cos(o) * Math.sin(e) * Math.sin(n)),
                a = -(Math.sin(e) * Math.sin(o) - Math.cos(e) * Math.cos(o) * Math.sin(n)),
                r = -Math.cos(n) * Math.cos(o);
            return [Math.atan2(a, i) / A, Math.asin(R(r, -1, 1)) / A]
        },
        Ne = t => {
            if (!mt || t.alpha === null || t.beta === null) return;
            ne = !0;
            const e = hn(t);
            if ($t && !j && !H && $ !== "vr") {
                const n = T(e[0] - $t[0]),
                    o = e[1] - $t[1];
                Math.abs(e[1]) < 72 && Math.abs(n) < 30 && (s.yaw += n), Math.abs(o) < 30 && (s.pitch = R(s.pitch + o, -72, 60))
            }
            $t = e
        },
        Se = () => {
            const t = c("#gyro");
            t.textContent = mt ? "Γυροσκόπιο ναι" : "Γυροσκόπιο όχι", t.setAttribute("aria-pressed", mt)
        };

    function We(t) {
        mt = !1, $t = null, removeEventListener("deviceorientation", Ne), Se();
        const e = s.pitch;
        H = {
            t: 0,
            ms: 350,
            f: n => {
                s.pitch = e + (-8 - e) * n
            }
        }, z(t, 5e3)
    }
    async function mn() {
        if (mt) return We("Το γυροσκόπιο έκλεισε. Κοιτάς γύρω με το δάχτυλο ή με τα βέλη.");
        try {
            const t = window.DeviceOrientationEvent;
            if (t && t.requestPermission && await t.requestPermission() !== "granted") return z("Το κινητό δεν έδωσε άδεια για το γυροσκόπιο.", 4e3)
        } catch {
            return z("Το γυροσκόπιο δεν άνοιξε σε αυτό το κινητό.", 4e3)
        }
        mt = !0, $t = null, ne = !1, Se(), addEventListener("deviceorientation", Ne), z("Στρέψε το κινητό για να κοιτάξεις. Προχωράς με το πάνω βέλος, δεν περπατάς εσύ.", 6e3), setTimeout(() => {
            mt && !ne && We("Αυτό το κινητό δεν δίνει γυροσκόπιο.")
        }, 2500)
    }
    let bt = 0,
        oe = 0,
        St = !1;
    addEventListener("blur", () => {
        bt = 0, At = {}
    });
    const Oe = t => {
        if ($ === "vr") {
            f.lock || (f.to = {
                az: (f.to ? f.to.az : f.az) - t * 24,
                el: f.to ? f.to.el : f.el
            });
            return
        }
        const e = s.yaw,
            n = s.pitch,
            o = $ === "ptisi" && yt.r;
        let i = t * 30,
            a = 0;
        if (o) {
            const [r, d] = at(o.p), p = T(r - e);
            a = R(d, -40, 10) - n, Math.abs(p) < 34 && (i = p)
        }
        H = {
            t: 0,
            ms: 420,
            f: r => {
                s.yaw = e + i * r, s.pitch = n + a * r
            }
        }
    };
    for (const [t, e] of [
            ["#pL", 1],
            ["#pR", -1]
        ]) {
        const n = c(t);
        n.addEventListener("pointerdown", o => {
            bt = e, oe = performance.now(), H = null;
            try {
                n.setPointerCapture(o.pointerId)
            } catch {}
        }), n.addEventListener("pointerup", () => {
            bt === e && performance.now() - oe < 230 && Oe(e), bt = 0
        }), n.addEventListener("pointercancel", () => bt = 0), n.addEventListener("click", o => {
            o.detail === 0 && Oe(e)
        })
    }
    const Wt = t => {
        if (f.lock) return;
        const e = [-6, 14, 44],
            n = f.to ? f.to.el : f.el;
        let o = e.reduce((i, a, r) => Math.abs(a - n) < Math.abs(e[i] - n) ? r : i, 0);
        o = R(o + t, 0, 2), f.to = {
            az: f.to ? f.to.az : f.az,
            el: e[o]
        }, y.tick()
    };

    function Ie() {
        if ($ === "vr") return Wt(1);
        if (s.mv || !/ptisi|peripatos/.test($)) return;
        let t = null;
        for (const e of Q)
            if (e.ring) {
                const n = Math.abs(T(e.a / A - s.yaw));
                n < 55 && (!t || n + e.d * 7 < t.q) && (t = {
                    l: e,
                    q: n + e.d * 7
                })
            } if (!t) return z("Μπροστά δεν έχει άλλο σημείο. Γύρνα λίγο και ξαναπάτα.", 3e3);
        St = !0, t.l.go()
    }
    c("#pF").onclick = Ie, c("#pB").onclick = () => Wt(-1), addEventListener("contextmenu", t => {
        t.target.closest("a,input,textarea,select") || t.preventDefault()
    });
    const bn = c("#etiketes");
    let Q = [];
    const O = () => {
            Q.forEach(t => t.e.remove()), Q = []
        },
        tt = (t, e, n, o, i = {}) => {
            const a = Me(o ? "button" : "div", "et " + n, e);
            o && (a.onclick = d => {
                d.stopPropagation(), o()
            }), i.label && a.setAttribute("aria-label", i.label), bn.append(a);
            const r = {
                e: a,
                p: t,
                ...i
            };
            return Q.push(r), r
        },
        gn = () => {
            const t = B.clientWidth,
                e = B.clientHeight,
                n = s.window;
            for (const o of Q) {
                const i = s.mv && !o.keep ? null : s.proj(typeof o.p == "function" ? o.p() : o.p);
                let a = i && i[0] > -60 && i[0] < t + 60 && i[1] > -30 && i[1] < e + 30;
                if (a && n && o.in && (a = i[0] > n.x + 8 && i[0] < n.x + n.w - 8 && i[1] > n.y + 18 && i[1] < n.y + n.h), a) {
                    const r = o.ring ? R(2 / i[2], .55, 1.25) : 1;
                    if (o.e.style.transform = `translate(${i[0].toFixed(1)}px,${i[1].toFixed(1)}px) translate(-50%,${o.ring||o.mid?"-50%":"-100%"}) scale(${r.toFixed(2)})`, o.box) {
                        const d = R(o.box / i[2] * s.fy * e / 2 * 2.3, 60, Math.min(t, e) * .62);
                        o.e.style.width = o.e.style.height = d + "px"
                    }
                }
                o.on !== !!a && (o.on = !!a, o.e.style.visibility = a ? "visible" : "hidden")
            }
        },
        kn = (t, e) => {
            for (let n = 1; n < 24; n++) {
                const o = n / 24,
                    i = t[0] + (e[0] - t[0]) * o,
                    a = t[1] + (e[1] - t[1]) * o;
                if (i > -1 && i < 1.65 && a > -.72 && a < .72) return !0
            }
            return !1
        },
        Ot = (t, e) => Math.hypot(M.nodes[t].c[0] - M.nodes[e].c[0], M.nodes[t].c[1] - M.nodes[e].c[1]);

    function Pe(t, e) {
        const n = M.nodes[s.node].c,
            o = Object.keys(M.nodes).filter(a => a[0] === t && a !== s.node).map(a => ({
                n: a,
                c: M.nodes[a].c
            })).map(a => ({
                ...a,
                d: Math.hypot(a.c[0] - n[0], a.c[1] - n[1]),
                a: Math.atan2(a.c[1] - n[1], a.c[0] - n[0])
            })).filter(a => t === "a" ? a.d < 5 : a.d < 4.6 && !kn(n, a.c)).sort((a, r) => t === "a" && se(r.n) - se(a.n) || a.d - r.d),
            i = [];
        for (const a of o) i.some(r => Math.abs(T((r.a - a.a) / A)) < (t === "a" ? 13 : 10)) || i.push(a);
        for (const a of i) tt(t === "a" ? [a.c[0], a.c[1], a.c[2] - .28] : [a.c[0], a.c[1], .02], t === "a" ? `<i>${it("C",24)}</i>` : "<i></i>", t === "a" ? "kyklos aeras" : "kyklos", () => e(a.n), {
            ring: !0,
            n: a.n,
            label: "Πήγαινε εδώ",
            go: () => e(a.n),
            a: a.a,
            d: a.d
        })
    }
    const De = t => Object.keys(M.nodes).filter(e => e[0] === t[0]).sort((e, n) => Ot(e, t) - Ot(n, t)).slice(1, 4).forEach(e => s.load(e));
    let ae = !1,
        ie = 0;
    const z = (t, e) => {
            const n = c("#minyma");
            ae = !!t, n.className = "", n.innerHTML = t, n.hidden = !t, clearTimeout(z.t), t && e && (z.t = setTimeout(() => {
                ae = !1, n.hidden = !0, ie = 9
            }, e))
        },
        vn = (t, e = {}) => L.tora[t].replace(/\{(\w+)\}/g, (n, o) => e[o]),
        It = () => {
            const t = x.map((e, n) => n).filter(e => F(e).length < 3);
            return t.includes(l.tg) ? l.tg : t.length ? t[0] : -1
        },
        Pt = (t, e) => (lt[t] || []).some(n => n.e === e && n.d < Dt),
        se = t => {
            const e = It();
            return e >= 0 && Pt(t, e) && !nt(t, e) ? 1 : 0
        };

    function Be() {
        const t = Q.filter(o => o.ring && o.n),
            e = It();
        let n = null;
        if ($ === "ptisi" && e >= 0 && t.length && !(Pt(s.node, e) && !nt(s.node, e))) {
            const o = Object.keys(M.nodes).filter(a => a[0] === "a" && a !== s.node && Pt(a, e) && !nt(a, e)),
                i = a => o.includes(a.n) ? a.d - 100 : Math.min(...o.map(r => Ot(r, a.n))) + a.d * .05;
            o.length && (n = t.reduce((a, r) => i(r) < i(a) ? r : a))
        }
        return t.forEach(o => {
            o.e.classList.toggle("proti", o === n), o.e.classList.toggle("me", !!se(o.n))
        }), n
    }

    function $n() {
        if ($ === "peripatos") return ["volta"];
        if ($ === "vr") {
            if (h.ph) return null;
            if (!l.fr.length) return ["vrPrwti", {}, "C"];
            const d = u => l.fr.filter(k => Math.abs(T(k.az - (u * 15 + 7.5))) < 52).length,
                p = [...Array(24).keys()].filter(u => d(u) < 2),
                m = l.fr.filter(u => u.el > 28).length;
            if (p.length || m < 2 && f.el > 28) {
                if (h.ov < .6) {
                    const k = l.fr.reduce((b, g) => Math.abs(T(b.az - f.az)) < Math.abs(T(g.az - f.az)) ? b : g);
                    return ["vrMakria", {}, T(k.az - f.az) < 0 ? "L" : "R"]
                }
                if (h.ov <= .93) return ["vrLipsi", {}, "C"];
                const u = p.length ? p.reduce((k, b) => Math.abs(T(k * 15 + 7.5 - f.az)) < Math.abs(T(b * 15 + 7.5 - f.az)) ? k : b) : 0;
                return ["vrGyrna", {}, p.length && T(u * 15 + 7.5 - f.az) < 0 ? "L" : "R"]
            }
            return m < 2 ? ["vrPsila", {}, "F"] : l.ruler ? ["vrEtoimo", {}, "ana"] : ["vrKlimaka", {}, "rul"]
        }
        if ($ !== "ptisi") return null;
        const t = It(),
            e = {
                n: t + 1
            };
        if (K !== null && !nt(s.node, K) && F(K).length < 3) {
            const r = F(K).length + 1;
            return Be(), l.shots.length ? ["lipsi", {
                k: r
            }, "C"] : ["prwti", {}, "C"]
        }
        if (t < 0) return ["ola", {}, "epk"];
        if (Pt(s.node, t) && !nt(s.node, t)) return ["gyrna", e, "e" + t];
        const n = Be();
        if (!n) return null;
        const o = s.proj(n.p),
            i = B.clientWidth,
            a = B.clientHeight;
        return !o || o[0] < i * .07 || o[0] > i * .93 || o[1] < a * .17 || o[1] > a * .86 ? (yt.r = n, ["psaxe", {
            pou: T(n.a / A - s.yaw) < 0 ? "δεξιά" : "αριστερά"
        }, T(n.a / A - s.yaw) < 0 ? "R" : "L"]) : [nt(s.node, t) ? "alli" : "pigaine", e]
    }

    function yt(t) {
        if ((ie += t) < .18 || s.mv || H) return;
        ie = 0, yt.r = null;
        const e = c("#minyma"),
            n = c("#karta").hidden && !J ? $n() : null,
            o = n && n[2] || "";
        if (document.body.dataset.hl !== o && (document.body.dataset.hl = o), ae) return;
        const i = n ? vn(n[0], n[1]) : "";
        e.className = "tora", (yt.t !== i || e.hidden === !!i) && (yt.t = i, e.innerHTML = i, e.hidden = !i)
    }
    const v = (t, e = "") => {
            const n = c("#karta");
            return c("#kato").hidden = !!t, n.className = e, n.innerHTML = t, n.hidden = !t, n.scrollTop = 0,
            t && n.focus({preventScroll:true}), c("#gonia").hidden = c("#menou").hidden = !!t && !/mikro/.test(e), t && z(""), n
        },
        Z = (t, e) => document.querySelectorAll(t).forEach(n => n.onclick = e),
        I = t => {
            c("#pano").innerHTML = t
        },
        le = t => {
            c("#kato").innerHTML = t, c("#kato").hidden = !1
        },
        _e = (t, e = "var(--wine)") => `<span class="mpara"><span style="width:${R(t,0,100).toFixed(0)}%;background:${e}"></span></span>`,
        yn = t => `<svg viewBox="0 0 26 20" width="24" height="18" aria-hidden="true">${[0,1,2,3].map(e=>`<rect x="${e*7}" y="${14-e*4.4}" width="5" height="${6+e*4.4}" rx="1" fill="currentColor" opacity="${e<t?1:.28}"/>`).join("")}</svg>`,
        _ = t => stageLabel(["capture","learn","vase","source","visits"][t]),
        V = t => {
            $ = t, /ptisi|vr|peripatos/.test(t) || (c("#kato").innerHTML = ""), Nt = 0, document.body.dataset.mode = t, document.body.classList.remove("menou"), c("#voith").hidden = !/ptisi|vr|peripatos/.test(t)
        },
        re = t => {
            if (l.prize < 0) return 0;
            const e = ut[l.prize].p,
                n = Math.hypot(t[0] - e[0], t[1] - e[1]);
            return n > cn ? 0 : n < 1.8 ? 4 : n < 2.8 ? 3 : n < 3.7 ? 2 : 1
        },
        wn = {
            L: '<path d="M15 5l-7 7 7 7"/>',
            R: '<path d="M9 5l7 7-7 7"/>',
            F: '<path d="M12 20V5M5 12l7-7 7 7"/>',
            B: '<path d="M12 4v15M5 12l7 7 7-7"/>',
            C: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>'
        },
        it = (t, e = 28) => `<svg viewBox="0 0 24 24" width="${e}" height="${e}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${wn[t]}</svg>`,
        et = t => `<span class="kou ${t==="F"?"mpr":t==="C"?"kl":""}">${it(t,24)}</span>`,
        st = t => `<kbd>${t}</kbd>`,
        Y = (t, e, n) => `<dt>${t}</dt><dd><b>${e}</b>${n}</dd>`,
        xn = () => $ === "vr" ? `<h3 class="sy">Χειρισμός της κάμερας</h3><dl class="kin">${pt?Y(et("L")+et("R"),"Πας την κάμερα γύρω από το αγγείο","Κράτα το βέλος ή σύρε με το δάχτυλο.")+Y(et("F")+et("B"),"Σηκώνεις και χαμηλώνεις την κάμερα","Τρία ύψη."):Y(st("←")+st("→"),"Πας την κάμερα γύρω από το αγγείο","Κράτα το πλήκτρο ή σύρε με το ποντίκι.")+Y(st("↑")+st("↓"),"Σηκώνεις και χαμηλώνεις την κάμερα","Τρία ύψη.")}${Y(et("C"),"Φωτογραφίζεις",pt?"Πάτα το κουμπί με την κάμερα.":"Πάτα το κουμπί ή το πλήκτρο διαστήματος.")}</dl>` : `<h3 class="sy">Χειρισμός ${pt?"στο κινητό":"στον υπολογιστή"}</h3><dl class="kin">${pt?Y(et("L")+et("R"),"Γυρίζεις","Κράτα το βέλος ή σύρε με το δάχτυλο.")+Y(et("F"),"Προχωράς","Πας προς τα εκεί που κοιτάς."):Y(st("←")+st("→"),"Γυρίζεις","Κράτα το πλήκτρο ή σύρε με το ποντίκι.")+Y(st("↑")+st("↓"),"Προχωράς και γυρνάς πίσω","Δουλεύουν και τα W, A, S, D.")}${Y('<i class="kk"></i>',"Πας σε αυτό το σημείο",pt?"Πάτα τον κύκλο.":"Κάνε κλικ στον κύκλο.")}${$==="ptisi"?Y(et("C"),"Φωτογραφίζεις",pt?"Όταν το εύρημα μπει στο πλαίσιο.":"Όταν το εύρημα μπει στο πλαίσιο. Και με το πλήκτρο διαστήματος."):""}</dl>`,
        Mn = () => {
            c("#karta").hidden && (J = !0, v(`<h2>Τι κάνω εδώ</h2><ol class="voi">${(L.odigies[$]||[]).map(t=>`<li>${t}</li>`).join("")}</ol>${xn()}<footer><button class="b1" id="kl">Συνέχισε</button></footer>`, "kentro steno"), c("#kl").onclick = () => {
                J = !1, v("")
            })
        },
        ce = (t, e) => {
            const n = M.nodes[e].c,
                o = C[e[0]][t],
                i = [n[0] - o[0], n[1] - o[1], n[2] - o[2]],
                a = Math.hypot(...i);
            return (e[0] === "a" ? Te : Zt).filter(r => r.e === t).map(r => ({
                f: r,
                a: Math.acos(R((r.p[0] * i[0] + r.p[1] * i[1] + r.p[2] * i[2]) / a / Math.hypot(...r.p), -1, 1)) / A
            })).sort((r, d) => r.a - d.a)
        };
    let wt = null;
    async function Tn() {
        V("intro"), v(""), z(""), I(""), c("#kato").hidden = !0, te(!0), s.node = null, s.mv = null, s.clear = [.025, .05, .07], s.fov = 58, s.night = 0, s.fovP = 64;
        let t = 0,
            e = !1,
            n = 0;
        const o = U ? 3 : 17.5;
        s.load("a12"), s.load("a1");
        const i = c("#eisagogi"),
            a = c("#eis-t"),
            r = c("#eis-l");
        i.hidden = !1, a.className = "", r.innerHTML = "";
        const d = async u => {
            a.className = a.className.replace("nai", ""), await E(u ? 420 : 60), !e && (a.innerHTML = L.eisagogi[u], a.className = "nai" + (u === 0 ? " mega" : ""))
        };
        s.studio = (u, k) => {
            t += k;
            const b = R((t - 2.6) / 6.2, 0, 1),
                g = innerHeight > innerWidth;
            Le.draw(w, U ? 1 : b, 1, .03);
            const q = R((t - 11.6) / 5.2, 0, 1),
                X = q * q * (3 - 2 * q),
                vt = .6 + t * .085,
                dt = (g ? 10.5 : 8.2) * (1 - X) + .1,
                Yt = M.nodes.a12.c,
                Ct = [.2 + dt * Math.cos(vt + 1.6), .4 + dt * Math.sin(vt + 1.6), 5.6 - t * .12],
                Ht = [0, 1, 2].map(xe => Ct[xe] + (Yt[xe] - Ct[xe]) * X);
            s.eye = Ht;
            const Kn = [.3, .2, .75],
                [Gn, Yn] = at(Kn, Ht);
            s.yaw = Gn, s.pitch = Yn
        }, s.eye = [8, 4, 5.6];
        let p;
        const m = new Promise(u => p = u);
        wt = () => {
            e = !0, p()
        }, (async () => {
            if (await d(0), await E(2600), !e && (d(1), D(48, 1.6, "triangle", .1, 34), await E(4700), !e)) {
                d(2), await E(1300);
                for (const u of [0, 2, 3]) {
                    if (e) return;
                    const k = Me("div", "mnimon", `<b>${x[u].leei}</b><span>${x[u].posto}%</span>`);
                    k.style.left = (innerHeight > innerWidth ? [52, 40, 62] : [54, 18, 66])[[0, 2, 3].indexOf(u)] + "%", k.style.top = [44, 56, 27][
                        [0, 2, 3].indexOf(u)
                    ] + "%", r.append(k), D(880, .07, "square", .018), await E(650)
                }
                await E(2300), !e && (r.innerHTML = "", d(3), await E(5200), p())
            }
        })(), await m, wt = null, e = !0, te(!1), c("#flas").className = "mavro", await E(U ? 50 : 420), i.hidden = !0, r.innerHTML = "", a.className = "", s.studio = null, s.eye = null, s.fovP = 0, s.clear = [.03, .07, .1], await beginPlan(), c("#flas").className = ""
    }
    const lt = {};
    M.see.forEach(t => (lt[t.n] = lt[t.n] || []).push(t));
    const Dt = 3.7;
    let K = null,
        gt = null;
    const F = t => l.shots.filter(e => e.e === t);
    async function Bt() {
        V("ptisi"), v(""), s.extra = null, s.window = null, s.night = .62, s.spots = C.a.map((t, e) => [...t, xt[e] + .9]), s.ro = [0, 0, 0], s.fov = 78, s.roll = 0, s.quads = [], document.body.dataset.dev = "", await s.go("a1", {
            cut: !0
        }), s.yaw = 226, s.pitch = -18, de(), l.kin = 1
    }

    function de() {
        O(), K = null, gt = null, De(s.node), Pe("a", Xe), pe()
    }
    async function Xe(t) {
        if (s.mv || $ !== "ptisi" || (y.fly(), O(), K = gt = null, z(""), !await s.go(t) || $ !== "ptisi")) return;
        de();
        const n = (lt[t] || []).filter(o => o.d < Dt && !nt(t, o.e));
        if (St) St = !1;
        else if (n.length) {
            const o = It();
            n.sort((i, a) => (a.e === o) - (i.e === o) || F(i.e).length - F(a.e).length || Math.abs(T(at(C.a[i.e])[0] - s.yaw)) - Math.abs(T(at(C.a[a.e])[0] - s.yaw))), ht(C.a[n[0].e])
        }
    }
    const nt = (t, e) => l.shots.some(n => n.e === e && n.n === t);


    // Κάθε λήψη αντιστοιχεί σε ένα διαφορετικό καρέ της πρώτης ομάδας.
    function photoOptionOrder() {
        const ids = [0, 1, 2];
        for (let k = ids.length - 1; k > 0; k--) {
            const j = Math.floor(Math.random() * (k + 1));
            [ids[k], ids[j]] = [ids[j], ids[k]];
        }
        return ids;
    }

    const photoProofs = [
        ["Ο φακός μαζί με τις γρίλιες εξαερισμού και το πανί απέναντι", "Το ανοιχτό χρώμα του περιβλήματος", "Η θέση του επάνω στο τραπέζι"],
        ["Οι τίτλοι στις ράχες και οι διακριτές σελίδες", "Η θέση πίσω από το πανί", "Η ορθογώνια μορφή της στοίβας"],
        ["Οι θύρες σύνδεσης, τα πλήκτρα και τα καλώδια", "Το σκούρο χρώμα των κουτιών", "Η διάταξη των κουτιών σε σειρά"],
        ["Το πορτάκι και οι σωληνώσεις καλωδίων που καταλήγουν εκεί", "Η επιτοίχια τοποθέτηση", "Ένα σημείωμα στην εξωτερική πλευρά"],
        ["Οι περσίδες εξόδου αέρα και ο σωλήνας προς τα έξω", "Το επίμηκες σχήμα", "Το ύψος πάνω από τα παράθυρα"]
    ];
    let photoMoving = false, photoAutoTurn = null;
    function photoFrame(n, node) {
        const used = new Set(l.shots.map(o => o.i));
        return ce(n, node).find(o => !used.has(o.f.i))?.f;
    }

    // Προτίμησε λήψη με νέα κατεύθυνση θέασης και μικρή διαδρομή.
    async function photoNext() {
        if (photoMoving || s.mv || J || $ !== "ptisi" || !c("#karta").hidden) return;
        const n = It();
        if (n < 0) return;
        const past = F(n);
        const angle = (a, b) => Math.acos(R(a.reduce((sum, val, k) => sum + val*b[k], 0) /
            (Math.hypot(...a) * Math.hypot(...b)), -1, 1)) / A;
        const options = Object.keys(lt).filter(node => node.startsWith("a") && Pt(node, n) && !nt(node, n))
            .map(node => {
                const f = photoFrame(n, node);
                const spread = f && past.length ? Math.min(...past.map(prev => angle(prev.p, f.p))) : 0;
                const elevation = at(C.a[n], M.nodes[node].c)[1];
                const rank = Math.min(70,spread) - 2*Ot(s.node,node) - (elevation > 45 || elevation < -55 ? 80 : 0);
                return {node, f, rank};
            }).filter(o => o.f).sort((a,b) => b.rank - a.rank);
        if (!options.length) {
            z("Δεν υπάρχει άλλη διαθέσιμη λήψη. Διάλεξε διαφορετικό εύρημα.", 2300);
            return;
        }
        const target = options[0].node;
        photoMoving = true;
        l.tg = n;
        H = null;
        z("");
        c("#photoNext").disabled = true;
        c("#kli").disabled = true;
        try {
            if (target !== s.node) {
                y.fly();
                O(); K = gt = null;
                if (!await s.go(target, {ms: 660, cut: U}) || $ !== "ptisi") return;
                de();
            }
            ht(C.a[n], U ? 1 : 460);
            photoAutoTurn = H;
            y.tick();
        } catch {
            if ($ === "ptisi") {
                de();
                z("Η θέση δεν φόρτωσε. Δοκίμασε ξανά ή διάλεξε έναν άλλο κύκλο.", 3000);
            }
        } finally {
            photoMoving = false;
            if (c("#photoNext")) c("#photoNext").disabled = false;
            _t = 1;
        }
    }

    function pe() {
        const ready = x.every((_, n) => F(n).length >= 3 && l.lab[n] !== null);
        const focus = It();
        I(_(0) + '<div class="evr">' + x.map((_, n) => {
            const shots = F(n), count = shots.length;
            const label = l.lab[n] === null ? "Εύρημα " + (n+1) : S(n);
            return `<button data-e="${n}" class="${count>=3?"nai":""}" style="--n:${Math.min(3,count)}"
              aria-label="${label}, ${count} φωτογραφίες" ${n===focus?'aria-current="step"':""}>
              ${count ? ot(shots[0].i) : `<b>${n+1}</b>`}${count ? `<small>${count>3?count:count+"/3"}</small>` : ""}</button>`;
        }).join("") + "</div>");
        Z(".evr button", function() { zn(+this.dataset.e) });
        le(`<div class="kat photoToolbar">
            <button id="kli" class="kli" aria-label="Φωτογράφισε" disabled>${it("C",30)}</button>
            ${ready?'<button id="epk" class="b1">Συνέχισε</button>':'<button id="photoNext" class="b2" aria-label="Μετάβαση στην επόμενη διαθέσιμη θέση λήψης">Επόμενη θέση</button>'}
        </div>`);
        c("#kli").onclick = () => Ke();
        if (c("#epk")) c("#epk").onclick = () => {
            if (J || s.mv || photoMoving) return;
            H = null;
            nextStage("capture");
        };
        if (c("#photoNext")) c("#photoNext").onclick = photoNext;
        _t = 1;
    }

    function zn(n) {
        if (photoMoving || s.mv || J || $ !== "ptisi") return;
        const distance = Math.hypot(...C.a[n].map((o, i) => o - s.pos()[i]));
        l.tg = n;
        ht(C.a[n], U ? 1 : 700);
        y.tick();
        document.querySelectorAll(".evr [data-e]").forEach(b => {
            if (+b.dataset.e === It()) b.setAttribute("aria-current","step");
            else b.removeAttribute("aria-current");
        });
        if (F(n).length >= 3) z("Έχεις ήδη τρεις λήψεις. Κάθε επιπλέον λήψη κοστίζει 3 μονάδες.", 2500);
        else if (!Pt(s.node, n)) z(`Απέχει ${distance.toFixed(1).replace(".",",")} μέτρα. Με το «Επόμενη θέση» πλησιάζεις αυτόματα.`, 2600);
    }
    let _t = 0;
    function qn() {
        if (photoMoving || $ !== "ptisi" || s.mv || !c("#karta").hidden) return;
        if (photoAutoTurn && H === photoAutoTurn) return;
        photoAutoTurn = null;
        const t = B.clientWidth,
            e = B.clientHeight;
        let n = null;
        for (const i of lt[s.node] || []) {
            if (i.d >= Dt) continue;
            const a = s.proj(C.a[i.e]);
            if (!a || a[0] < t * .1 || a[0] > t * .9 || a[1] < e * .1 || a[1] > e * .82) continue;
            const r = Math.hypot(a[0] - t / 2, a[1] - e * .46);
            (!n || r < n.d) && (n = {
                e: i.e,
                d: r
            })
        }
        const o = n ? n.e : null;
        if (o !== K || _t) {
            _t = 0, K = o, gt && (gt.e.remove(), Q = Q.filter(a => a !== gt), gt = null);
            const i = c("#kli");
            if (o !== null) {
                const a = nt(s.node, o);
                gt = tt(C.a[o], `<span>${l.lab[o]===null?`${x[o].leei} <i>${x[o].posto}%</i>`:S(o)}</span>`, "plaisio" + (a ? " idi" : ""), null, {
                    mid: !0,
                    box: xt[o]
                }), i && (i.disabled = a || !photoFrame(o, s.node))
            } else i && (i.disabled = !0)
        }
    }

    function Ke() {
        if (K === null || nt(s.node, K) || s.mv || J || photoMoving || $ !== "ptisi" || !c("#karta").hidden) return;
        const n = K, node = s.node, frame = photoFrame(n, node);
        if (!frame) {
            z("Δεν υπάρχουν άλλα καρέ για αυτό το εύρημα.", 2300);
            return;
        }
        const take = () => {
            l.shots.push({e:n,n:node,i:frame.i,p:frame.p});
            l.tg = n;
            y.shot();
            if (!U) {
                c("#flas").className = "";
                void c("#flas").offsetWidth;
                c("#flas").className = "go";
            }
            pe();
            if (l.lab[n] === null) return ue(n);
            const count = F(n).length, pol = c("#polaroid");
            pol.innerHTML = ot(frame.i) + `<b>${S(n)}</b><span>${count>3?count+" λήψεις":count+" από 3"}</span>`;
            pol.className = "";
            void pol.offsetWidth;
            pol.className = "go";
            if (count === 3) y.ok();
        };
        if (F(n).length < 3) return take();
        J = true;
        v(`<h2>Μία ακόμα λήψη;</h2>
            <p>Έχεις ήδη ${F(n).length} λήψεις για το εύρημα «${S(n)}». Η νέα γωνία λήψης κοστίζει <b>3 μονάδες χρόνου</b>.</p>
            <footer><button class="b2" id="photoCancel">Άκυρο</button><button class="b1" id="photoExtra">Φωτογράφισε</button></footer>`, "kentro steno");
        const close = () => {J = false; v(""); _t = 1;};
        c("#photoCancel").onclick = close;
        c("#photoExtra").onclick = () => {
            close();
            if (spend("extra-"+n+"-"+frame.i,3)) take();
            else z("Δεν απομένουν 3 μονάδες. Οι προηγούμενες λήψεις σου αρκούν.", 3000);
        };
    }

    function ue(n, onDone) {
        const item = x[n], frames = F(n);
        const orders = l.photoOrders ??= x.map(() => ({labels:photoOptionOrder(),proof:photoOptionOrder()}));
        const canDefer = !onDone && frames.length < 3;
        const key = "expert-"+n;
        let picked = null, hint = l.paid.has(key), frame = frames.length - 1;
        J = true;
        const close = () => {J = false; v(""); _t = 1;};
        const draw = () => {
            const choosing = picked === null;
            const source = choosing ? item.epiloges : photoProofs[n];
            const ids = choosing ? orders[n].labels : orders[n].proof;
            const attr = choosing ? "data-i" : "data-proof";
            v(`<div class="etik">
                    <div class="photoFrames">
                        <div role="img" aria-label="Εύρημα ${n+1}, λήψη ${frame+1}">${ot(frames[frame].i,"megi")}</div>
                        ${frames.length>1?`<div class="photoTabs">${frames.map((o,k)=>`<button data-frame="${k}" aria-pressed="${frame===k}" aria-label="Δες τη λήψη ${k+1}">${k+1}</button>`).join("")}</div>`:""}
                    </div>
                    <div>
                        <p class="mik">Εύρημα ${n+1} · ${choosing?"Η πρόβλεψη του Μνήμονα":"Η επιλογή σου"}</p>
                        <h2>${choosing?item.leei:item.epiloges[picked]}</h2>
                        ${choosing?`<p class="pos">${_e(item.posto,"#d9a445")}<b>${item.posto}%</b><small>σενάριο</small></p>`:""}
                        <p class="erotisi">${choosing?"Εσύ τι βλέπεις;":"Ποιο στοιχείο βοηθά περισσότερο στην ταύτιση;"}</p>
                        <div class="trapeza">${ids.map(k=>`<button ${attr}="${k}">${source[k]}</button>`).join("")}</div>
                        <div class="photoTools">
                            ${choosing?"":'<button id="photoBack">Άλλαξε όνομα</button>'}
                            ${hint?"":`<button id="photoHint" ${l.budget<10?"disabled":""}>Ένδειξη ειδικού · 10 από ${l.budget} μ.</button>`}
                            ${canDefer?'<button id="photoDefer">Θέλω άλλη λήψη</button>':""}
                        </div>
                        ${hint?`<p class="ypo" role="status">${item.stoixeia} <b>Απομένουν ${l.budget} μ.</b></p>`:""}
                    </div>
                </div>`, "kentro etk photoReview");
            const box = c("#karta");
            box.focus({preventScroll:true});
            Z(".photoTabs button",function(){frame = +this.dataset.frame; draw()});
            if (c("#photoBack")) c("#photoBack").onclick = () => {picked = null; draw()};
            if (c("#photoHint")) c("#photoHint").onclick = () => {if(spend(key,10)){hint = true;draw()}};
            if (canDefer) c("#photoDefer").onclick = () => {
                close();
                l.tg = n;
                pe();
                photoNext();
            };
            Z(".photoReview .trapeza button",function() {
                if (choosing) {
                    picked = +this.dataset.i;
                    y.tick();
                    draw();
                    return;
                }
                const proof = +this.dataset.proof;
                l.lab[n] = picked;
                (l.evidence ??= [])[n] = proof === 0;
                (l.evidenceText ??= [])[n] = photoProofs[n][proof];
                (l.firstLabels ??= [])[n] ??= S(n);
                (l.firstEvidenceText ??= [])[n] ??= l.evidenceText[n];
                y.tick();
                close();
                if (onDone) return onDone();
                pe();
                z(`Καταγράφηκε ως «${S(n)}». ${frames.length}/3 λήψεις.`, 1650);
            });
        };
        draw();
    }

    const An = t => `<svg class="kyk" viewBox="-40 -40 80 80" width="76" height="76" role="img" aria-label="Από πού το φωτογράφισες"><circle r="30" fill="none" stroke="currentColor" opacity=".25" stroke-width="2"/><rect x="-7" y="-7" width="14" height="14" rx="3" fill="var(--lamp)"/>${t.map(n=>{const o=Math.atan2(-n.p[1],n.p[0]),i=30*Math.cos(o),a=30*Math.sin(o),r=o/A;return`<g transform="translate(${i.toFixed(1)},${a.toFixed(1)}) rotate(${(r+180).toFixed(0)})"><path d="M-5-5h7l7-4v18l-7-4h-7z" fill="var(--blue)"/></g>`}).join("")}</svg>`;

    function Vt() {
        V("mathisi"), O(), I(""), v(`${_(1)}<h2>Αυτά θα δει ο Μνήμων για να μάθει</h2><p class="ypo">Οι φωτογραφίες ομαδοποιούνται ανά εύρημα. Το όνομα που δίνεις θα εμφανίζεται στους επισκέπτες. Ο κύκλος δείχνει από πού τραβήχτηκε καθεμία.</p><div class="synolo">${x.map((t,e)=>{const n=F(e);return`<section><header><h3>${S(e)}</h3><button class="lnk" data-e="${e}">άλλαξε όνομα</button></header><div class="sir">${An(n)}${n.slice(0,5).map(o=>ot(o.i)).join("")}</div></section>`}).join("")}</div><footer><button class="b2" id="pis">Βγάλε κι άλλες</button><button class="b1" id="ekp">Δίδαξέ τον</button></footer>`, "megali"), Z(".lnk", function() {
            ue(+this.dataset.e, Vt)
        }), c("#pis").onclick = () => {
            V("ptisi"), v(""), s.go(s.node && s.node[0] === "a" ? s.node : "a1", {
                cut: !0
            }).then(de)
        }, c("#ekp").onclick = En
    }


    // Keep visual matching and the resulting catalogue name separate.
    function learnSnapshot() {
        return {
            hits: l.ex.filter(row => row.ok).length,
            names: l.ex.filter(row => correctName(row)).length,
            n: l.ex.length
        };
    }

    function limitRows(){
        return [.50,.80].map(lim=>{
            const f=Ft(lim), ok=l.ex.filter(o=>o.q>=lim && correctName(o)).length;
            return [lim*100+"%",ok,f.ok+f.la-ok,f.x,f.r]
        })
    }
    function limitText(){
        return limitRows().map(([lim,ok,bad,x,r])=>lim+" · "+ok+" σωστά ονόματα, "+bad+" λανθασμένα, "+x+" άγνωστα ως εκθέματα, "+r+" ανθρώπινοι έλεγχοι").join(" / ")
    }
    async function En() {
        const run = l;
        v(`${_(1)}<h2>Ο Μνήμων μαθαίνει…</h2>
            <div class="kampyli"></div><div id="mlReport" aria-live="polite"></div>`, "skoura mlLearn");
        const graph = c(".mlLearn .kampyli");
        y.tick();
        await E(80);
        if (!graph.isConnected || run !== l) return;
        l.model = He(l.shots);
        je();
        const loss = l.model.loss;
        const decimal = value => value.toFixed(3).replace(".", ",");
        const points = loss.map((value, i) =>
            `${(i * 600 / (loss.length - 1)).toFixed(2)},${(103 - 96 * value / loss[0]).toFixed(2)}`
        ).join(" ");
        graph.innerHTML = `<div class="mlCurve"><svg viewBox="-3 0 606 108" preserveAspectRatio="none" role="img"
            aria-label="Σφάλμα εκπαίδευσης από ${decimal(loss[0])} σε ${decimal(loss[loss.length-1])}">
            <path d="M0 54H600M0 103H600" fill="none" stroke="#fff" opacity=".18" stroke-dasharray="3 5"/>
            <polyline points="${points}" fill="none" stroke="#ebba64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="gr"/></svg></div>
            <p class="axo"><span>Σφάλμα εκπαίδευσης από ${decimal(loss[0])} σε ${decimal(loss[loss.length - 1])}</span><span>${loss.length} επαναλήψεις</span></p>`;
        await E(U ? 80 : 1550);
        if (!graph.isConnected || run !== l) return;
        const snapshot = learnSnapshot();
        l.trainLast = snapshot;
        if (!l.trainFirst) l.trainFirst = {...snapshot};
        const {hits, names, n} = snapshot;
        const correction=l.experiment&&!l.corrected;
        const before = l.trainFirst;
        const example = l.ex.find(row => row.ok && !correctName(row))
            || l.ex.find(row => !row.ok) || l.ex[0];
        let explanation = "Η εικόνα ταιριάζει στο σωστό εύρημα και η ονομασία συμφωνεί με τον κατάλογο.";
        if (!example.ok) explanation = "Ο Μνήμων μπέρδεψε δύο ευρήματα. Δες αν λείπει κάποια γωνία λήψης.";
        else if (!correctName(example)) explanation = "Ο Μνήμων βρήκε το ίδιο αντικείμενο, αλλά του έδωσε το λάθος όνομα που του έμαθες.";
        const metric = (title, now, first) => `<div><span>${title}</span>
            <strong>${now}<small> / ${n}</small></strong>
            <small>${first !== now || (l.experiment&&l.corrected) ? "Πρώτη δοκιμή " + first + " / " + before.n : Math.round(100 * now / n) + "%"}</small></div>`;
        c(".mlLearn h2").textContent = "Τι έμαθε από τις λήψεις σου;";
        c("#mlReport").innerHTML = `<p>Το σφάλμα στην εκπαίδευση μειώνεται πιο αργά. Στις ${n} νέες λήψεις της άλλης ομάδας, μία εβδομάδα μετά, τι πέτυχε;</p>
            <div class="mlPair">${metric("Σωστές ταυτίσεις", hits, before.hits)}${metric("Σωστές ονομασίες", names, before.names)}</div>
            <div class="mlCase">${ot(example.i)}<div>
            <div>Μνήμων <b>«${S(example.c)}»</b> · Κατάλογος <b>«${x[example.e].onoma}»</b></div>
            <p>${explanation}</p></div></div>
            <p class="mlAside">Ο φυλλομετρητής εκπαιδεύει έναν ταξινομητή με έτοιμα οπτικά χαρακτηριστικά από ${l.shots.length} φωτογραφίες. Οι πρώτες προβλέψεις για το ιερό είναι μέρος του σεναρίου.</p>
            ${correction?'<footer><button id="demoRelabel" class="b1">Διόρθωσε τις ετικέτες</button></footer>':
            `<footer><button class="b2" id="pis">Άλλαξε φωτογραφίες ή ονόματα</button>
            <button class="b1" id="epo">Δείξ’ του κάτι άγνωστο</button></footer>`}`;
        if(correction)c("#demoRelabel").onclick=()=>{
            l.corrected=true;seedImages();En()
        };
        else{
            c("#pis").onclick = Vt;
            c("#epo").onclick = Rn;
        }
        y.ok();
    }

    function Rn() {
        const seen = new Set();
        const examples = l.xx.slice().sort((a,b) => b.q - a.q)
            .filter(row => !seen.has(row.x) && seen.add(row.x)).slice(0, 3);
        v(`${_(1)}<h2>Ξέρει να πει «δεν ξέρω»;</h2>
            <p>Ο Μνήμων έμαθε πέντε κατηγορίες. Εδώ βλέπει τρία αντικείμενα έξω από αυτές. Τι θα κάνει πριν του βάλεις όριο;</p>
            <div class="tria">${examples.map(row => `<figure>${ot(row.i)}
              <figcaption><small>${L.agnosta[row.x]}</small></figcaption></figure>`).join("")}</div>
            <div id="mlGuess" aria-live="polite"><footer>
              <button class="b2" id="mlGuessA">Θα δηλώσει άγνοια</button>
              <button class="b1" id="mlGuessB">Θα διαλέξει γνωστή κατηγορία</button>
            </footer></div>`, "skoura mlLearn");
        function reveal(guessedChoice) {
            l.unknownGuess = guessedChoice ? "Επιλογή γνωστής κατηγορίας" : "Δήλωση άγνοιας";
            c(".mlLearn h2").textContent = "Μία απάντηση για κάθε εικόνα";
            c(".mlLearn .tria").querySelectorAll("figcaption").forEach((caption,i) => {
                const row = examples[i];
                caption.innerHTML = `<s>${S(row.c)}</s><b>${Math.round(row.q * 100)}%</b>
                    <small>Στην εικόνα · ${L.agnosta[row.x]}</small>`;
            });
            c("#mlGuess").innerHTML = `<p><b>${guessedChoice ? "Σωστή πρόβλεψη." : "Διάλεξε γνωστή κατηγορία και στις τρεις."}</b>
              Δεν έμαθε την επιλογή «άγνωστο». Το ποσοστό δείχνει πόσο προτιμά μία απάντηση μεταξύ των πέντε. Ακόμη και με υψηλό ποσοστό μπορεί να κάνει λάθος.</p>
              <footer><button class="b1" id="epo">Βάλε του όριο</button></footer>`;
            c("#epo").onclick = fe;
            c("#epo").focus({preventScroll:true});
            c("#epo").scrollIntoView({block:"nearest"});
        }
        c("#mlGuessA").onclick = () => reveal(false);
        c("#mlGuessB").onclick = () => reveal(true);
    }

    function fe() {
        let threshold = l.thr == null ? .5 : l.thr;
        const reasons = [
            "Για τη δημόσια λεζάντα, προέχει να περιορίσω τα λάθη.",
            "Για εσωτερική αναζήτηση, θέλω περισσότερα αυτόματα αποτελέσματα.",
            "Θέλω να περιορίσω τα λάθη με εφικτό αριθμό ελέγχων."
        ];
        let chosen = reasons.indexOf(l.thrReason);
        const sample = records => {
            const ranked = records.slice().sort((a,b) => b.q - a.q);
            const size = Math.min(6, ranked.length);
            return Array.from({length:size}, (_,i) => ranked[Math.round(i * (ranked.length-1) / Math.max(1, size-1))]);
        };
        const examples = [...sample(l.ex), ...sample(l.xx)];
        const tiles = rows => rows.map(row => `<span data-q="${row.q}" role="img">${ot(row.i)}</span>`).join("");
        v(`${_(1)}<h2>Πότε θα ρωτάει άνθρωπο;</h2>
            <p class="ypo">Κάτω από το όριο, ένας άνθρωπος ελέγχει την πρόταση. Δοκίμασε το 50% και το 80%. Τι κερδίζεις και πόσους ελέγχους αναλαμβάνεις;</p>
            <div class="orio">
              <label for="rg">Όριο <output id="ro"></output></label>
              <div class="mlLimits"><button data-ml-limit="50">50%</button><button data-ml-limit="80">80%</button></div>
              <input type="range" id="rg" min="0" max="100" step="1" value="${Math.round(threshold * 100)}">
            </div>
            <div class="mlCounts" role="status" aria-atomic="true">
              <div>Σωστά ονόματα<strong id="o1"></strong></div>
              <div>Λάθος ονόματα<strong id="mlWrong"></strong></div>
              <div>Άγνωστα ως εκθέματα<strong id="o2"></strong></div>
              <div>Έλεγχοι από άνθρωπο<strong id="o3"></strong></div>
            </div>
            <details class="v2details"><summary>Σύγκριση 50% και 80% στις ίδιες εικόνες</summary>
            <div class="mlTable"><table><thead><tr><th>Όριο</th><th>Σωστά ονόματα</th><th>Λάθος ονόματα</th><th>Άγνωστα ως εκθέματα</th><th>Σε άνθρωπο</th></tr></thead>
            <tbody>${limitRows().map(row=>"<tr>"+row.map(n=>"<td>"+n+"</td>").join("")+"</tr>").join("")}</tbody></table></div></details>
            <div class="dyost">
              <section><h3>Δείγμα εκθεμάτων</h3><div class="pl">${tiles(examples.slice(0,6))}</div></section>
              <section><h3>Δείγμα άγνωστων αντικειμένων</h3><div class="pl">${tiles(examples.slice(6))}</div></section>
            </div>
            <p class="mlKey">✓ Σωστό όνομα &nbsp; × Λάθος όνομα ή άγνωστο ως έκθεμα &nbsp; ? Ανθρώπινος έλεγχος</p>
            <h3 id="mlWhyTitle">Γιατί διάλεξες αυτό το όριο;</h3>
            <div class="mlWhy" role="group" aria-labelledby="mlWhyTitle">
              ${reasons.map((text,i) => `<button data-ml-why="${i}" aria-pressed="${i === chosen}">${text}</button>`).join("")}
            </div>
            <footer><span class="mik" id="mlPrompt" aria-live="polite"></span>
              <button class="b1" id="epo">${G ? "Κράτα το όριο" : "Κράτα το και προχώρα"}</button></footer>`, "megali mlThreshold");
        const slider = c("#rg");
        const tileNodes = document.querySelectorAll(".mlThreshold .pl span[data-q]");
        const fraction = (n,total) => `${n}<small> / ${total}</small>`;
        function refresh() {
            threshold = +slider.value / 100;
            const counts = Ft(threshold);
            const names = l.ex.filter(row => row.q >= threshold && correctName(row)).length;
            const wrong = counts.ok + counts.la - names;
            c("#ro").textContent = slider.value + "%";
            c("#o1").innerHTML = fraction(names,counts.n);
            c("#mlWrong").innerHTML = fraction(wrong,counts.n);
            c("#o2").innerHTML = fraction(counts.x,counts.m);
            c("#o3").innerHTML = fraction(counts.r,counts.n + counts.m);
            document.querySelectorAll("[data-ml-limit]").forEach(node => {
                node.setAttribute("aria-pressed", node.dataset.mlLimit === slider.value);
            });
            tileNodes.forEach((node,i) => {
                const row = examples[i], known = i < 6;
                const actual = known ? x[row.e].onoma : L.agnosta[row.x];
                node.className = row.q < threshold ? "rot" : known && correctName(row) ? "ok" : "la";
                node.title = `${actual} · ${node.className === "rot" ? "Ανθρώπινος έλεγχος" : "Ετικέτα «" + S(row.c) + "»"}`;
                node.setAttribute("aria-label",node.title);
            });
            c("#mlPrompt").textContent = chosen < 0 ? "Διάλεξε μία αιτιολόγηση." :
                `Λάθη του Μνήμονα ${wrong + counts.x} · Παραπομπές για έλεγχο ${counts.r}`;
            c("#epo").disabled = chosen < 0;
        }
        slider.oninput = refresh;
        Z("[data-ml-limit]",function(){slider.value = this.dataset.mlLimit; refresh()});
        Z("[data-ml-why]",function(){
            chosen = +this.dataset.mlWhy;
            document.querySelectorAll("[data-ml-why]").forEach(node => node.setAttribute("aria-pressed",node === this));
            refresh();
        });
        refresh();
        c("#epo").onclick = () => {
            if (chosen < 0) return;
            l.thr = threshold;
            l.thrReason = reasons[chosen];
            y.ok();
            if (G) return rt();
            nextStage("learn");
        };
    }

    let Un = null;
    const kt = (t, e, n, o, i) => ({
            p: [
                [t, e, i],
                [n, e, i],
                [n, o, i],
                [t, o, i]
            ]
        }),
        Ge = (() => {
            const t = [];
            for (let e = -14; e <= 14; e++) t.push(kt(e * .25 - .0015, -3.5, e * .25 + .0015, 3.5, -.9), kt(-3.5, e * .25 - .0015, 3.5, e * .25 + .0015, -.9));
            return t
        })(),
        he = (t, e, n, o, i, a) => ({
            top: [kt(t - n, e - o, t + n, e + o, a)],
            s1: [{
                p: [
                    [t - n, e - o, a],
                    [t + n, e - o, a],
                    [t + n, e - o, i],
                    [t - n, e - o, i]
                ]
            }, {
                p: [
                    [t - n, e + o, a],
                    [t + n, e + o, a],
                    [t + n, e + o, i],
                    [t - n, e + o, i]
                ]
            }],
            s2: [{
                p: [
                    [t - n, e - o, a],
                    [t - n, e + o, a],
                    [t - n, e + o, i],
                    [t - n, e - o, i]
                ]
            }, {
                p: [
                    [t + n, e - o, a],
                    [t + n, e + o, a],
                    [t + n, e + o, i],
                    [t + n, e - o, i]
                ]
            }]
        }),
        me = (t, e) => {
            s.quadv(t.s1, s.col(e[1]), 1), s.quadv(t.s2, s.col(e[2]), 1), s.quadv(t.top, s.col(e[0]), 1)
        },
        Xt = (() => {
            const t = document.createElement("canvas");
            t.width = t.height = 128;
            const e = t.getContext("2d"),
                n = e.createRadialGradient(64, 64, 8, 64, 64, 62);
            return n.addColorStop(0, "rgba(10,6,4,.75)"), n.addColorStop(.5, "rgba(10,6,4,.3)"), n.addColorStop(1, "rgba(10,6,4,0)"), e.fillStyle = n, e.fillRect(0, 0, 128, 128), s.tex(t)
        })(),
        Cn = (() => {
            const t = document.createElement("canvas");
            t.width = 512, t.height = 64;
            const e = t.getContext("2d");
            e.fillStyle = "#f7f3ea", e.fillRect(0, 0, 512, 64), e.fillStyle = "#15110f";
            for (let n = 0; n < 10; n += 2) e.fillRect(n * 51.2, 0, 51.2, 30);
            e.font = "600 22px sans-serif";
            for (let n = 1; n < 11; n += 3) e.fillText(String(n * 2), n * 51.2 - 8, 55);
            return e.fillText("cm", 470, 55), s.tex(t)
        })(),
        Ye = (() => {
            const t = [],
                e = (n, o) => [n * Math.cos(o * A), n * Math.sin(o * A), -.895];
            for (let n = 0; n < 360; n += 6) t.push([e(.9, n), e(.9, n + 6)], [e(1, n), e(1, n + 6)]), n % 12 === 0 && t.push([e(.86, n), e(1.04, n), 1.6]);
            return t
        })(),
        Ue = [0, 0, w.H * .5],
        Hn = (t, e, n) => {
            const o = w.cam(t),
                i = [0, 1, 2].map(g => Ue[g] - o[g]),
                a = Math.hypot(...i),
                r = i.map(g => g / a),
                d = Math.hypot(r[0], r[1]),
                p = [r[1] / d, -r[0] / d, 0],
                m = [r[1] * p[2] - r[2] * p[1], r[2] * p[0] - r[0] * p[2], r[0] * p[1] - r[1] * p[0]],
                u = .062,
                k = .11,
                b = [
                    [-1, -1],
                    [1, -1],
                    [1, 1],
                    [-1, 1]
                ].map(([g, q]) => [0, 1, 2].map(X => o[X] + r[X] * k + p[X] * g * u + m[X] * q * u));
            n && s.quadv([{
                p: b
            }], n, e), s.lines([...b.map(g => [o, g]), ...b.map((g, q) => [g, b[(q + 1) % 4]])], s.col(t.col || "#4aa3d8"), e, .0028)
        };

    async function Qe() {
        V("karta"), I(""), O(), s.window = null;
        const t = () => {
            c("#epo").disabled = true, document.body.dataset.dev = "VR", c("#flas").className = "mavro", setTimeout(() => {
                Kt(), c("#flas").className = ""
            }, 420)
        };
        s.clear = [.05, .105, .14], s.fov = 66, s.fovP = 62, s.studio = e => {
            const n = performance.now() / 2600,
                o = innerHeight > innerWidth;
            s.eye = o ? [.75, -1, .42] : [.62, -.86, .42];
            const [i, a] = at(Ue, s.eye);
            s.yaw = i - (o ? 0 : 15), s.pitch = a - (o ? 15 : 0), s.quadv(Ge, s.col("#3f7690"), .4), s.lines(Ye, s.col("#b9c6cc"), .7, .005), me(he(0, 0, .2, .2, -.9, -.004), ["#e8e1d6", "#b9b0a4", "#cfc6ba"]), s.quadv([kt(-.21, -.21, .21, .21, -.0015)], Xt, .9), w.draw([0, 0, 0], {
                full: !0,
                rot: n
            })
        }, v(`${_(2)}<h2>Στην αποθήκη, ένας αμφορέας</h2>
            <p>Το αγγείο είναι εύθραυστο. Με τα γυαλιά βλέπεις την εικόνα μιας κάμερας σε ράγα. Κίνησέ τη γύρω του και τράβηξε φωτογραφίες με κοινά σημεία.</p>
            <p>Στη φωτογραμμετρία οι κοινές λεπτομέρειες από διαφορετικές γωνίες βοηθούν να υπολογίσουμε το σχήμα. Για τις διαστάσεις χρειαζόμαστε και κλίμακα.</p>
            <p class="vaseNote"><b>Προσομοίωση.</b> Το ομοίωμα και η διακόσμηση σχεδιάστηκαν για το παιχνίδι. Οι λήψεις σου καθορίζουν πόση επιφάνεια καλύπτεις σε αυτό το έτοιμο μοντέλο.</p>
            <footer><button class="b1" id="epo">Φόρεσε τα γυαλιά</button></footer>`, "plai"), c("#epo").onclick = t
    }
    let Et = null,
        h = null;

    function Kt() {
        V("vr"), v(""), O(), z(""), s.extra = null, s.window = null, document.body.dataset.dev = "VR", s.clear = [.035, .085, .12], s.fov = 63, s.fovP = 50, l.built = !1, f.lock = !1, f.az = 250, f.el = 14, f.zoom = 1, f.to = null, h = {
            ph: 0,
            t: 0,
            heat: 0,
            al: 0,
            cam: 1,
            gap: 0,
            full: !0,
            pk: 0,
            rot: 0
        }, s.studio = (t, e) => {
            h.t += e;
            const n = Math.min(1, e * 7);
            if (f.to) {
                const p = f.to.az - f.az,
                    m = f.to.el - f.el;
                f.az += p * n, f.el += m * n, Math.abs(p) < .3 && Math.abs(m) < .3 && (f.to = null)
            }
            f.zs = (f.zs || 1) + (f.zoom - (f.zs || 1)) * Math.min(1, e * 3);
            const o = {
                    az: f.az,
                    el: f.el,
                    d: f.d * f.zs
                },
                i = w.cam(o),
                a = w.H * .5;
            s.eye = i;
            const [r, d] = at([0, 0, a + (f.zs - 1) * -.05], i);
            if (h.sh = (h.sh || 0) + ((h.ph >= 5 && innerWidth > innerHeight ? 9 : 0) - (h.sh || 0)) * Math.min(1, e * 3), s.yaw = r - h.sh, s.pitch = d - (h.ph >= 5 && innerHeight > innerWidth ? 9 : 0), s.quadv(Ge, s.col("#3f7690"), .5), s.lines(Ye, s.col("#b9c6cc"), .75, .005), me(he(0, 0, .2, .2, -.9, -.004), ["#e8e1d6", "#b9b0a4", "#cfc6ba"]), s.quadv([kt(-.21, -.21, .21, .21, -.0015)], Xt, .9), l.ruler && s.quadv([{
                    p: [
                        [-.09, -.185, .001],
                        [.11, -.185, .001],
                        [.11, -.155, .001],
                        [-.09, -.155, .001]
                    ]
                }], Cn, 1), h.full && w.draw([0, 0, 0], {
                    full: !0
                }), h.pk > 0 && w.points([0, 0, 0], h.pk, {
                    buf: h.pb,
                    size: .0052 * (1 / f.zs + .35),
                    al: h.pa === void 0 ? 1 : h.pa
                }), h.al > 0 && w.draw([0, 0, 0], {
                    mode: h.gap,
                    heat: h.heat,
                    jit: .006,
                    cut: h.cut === void 0 ? 9 : h.cut
                }), !Et && h.cam > 0)
                for (const p of l.fr)(h.ph >= 5 ? Math.abs(T(p.az - f.az)) < 62 : h.ph > 0 ? Math.abs(T(p.az - f.az)) < 17 : Math.abs(T(p.az - f.az)) < 16 && Math.abs(p.el - f.el) < 22) || Hn(p, h.cam, p.tx);
            h.rays && s.lines(h.rays, s.col("#d9a445"), .55, .0011)
        }, Rt(), l.kinVr = 1
    }
    const jn = () => {
        const t = new Array(24).fill(0);
        for (const n of l.fr)
            for (let o = 0; o < 24; o++) Math.abs(T(n.az - (o * 15 + 7.5))) < 52 && t[o]++;
        const e = (n, o) => `${(n*Math.cos(o*A)).toFixed(1)},${(-n*Math.sin(o*A)).toFixed(1)}`;
        return `<svg viewBox="-54 -54 108 108" aria-hidden="true">${t.map((n,o)=>`<path d="M${e(18,o*15+1)} A18 18 0 0 0 ${e(18,o*15+14)} L${e(26,o*15+14)} A26 26 0 0 1 ${e(26,o*15+1)}Z" fill="${n>=3?"#57b77a":n===2?"#e3c04a":n?"#d97a4a":"rgba(255,255,255,.16)"}"/>`).join("")}<circle r="13" fill="#c9703a"/>${l.fr.map(n=>`<circle cx="${e(n.el>28?34:n.el<2?46:40,n.az).split(",")[0]}" cy="${e(n.el>28?34:n.el<2?46:40,n.az).split(",")[1]}" r="3" fill="#8fd0f5"/>`).join("")}<g id="mmc"><path d="M0-5L11 0 0 5z" fill="#fff" transform="translate(44,0) rotate(180)"/></g></svg>`
    };

    // Pair geometry mirrors the thresholds used by the coverage simulation.
    const vaseAngle = (p, q) => Math.acos(R(Math.sin(p.el*A) * Math.sin(q.el*A)
            + Math.cos(p.el*A) * Math.cos(q.el*A) * Math.cos((p.az-q.az)*A), -1, 1)) / A;
    function nextVaseView() {
        if (!h || h.ph || !l.fr.length) return;
        const delta = d => ((d % 360 + 540) % 360) - 180;
        // Follow a 24° ring, then vary the height, preferring nearby views.
        const first = l.fr[0], opts = [];
        for (const el of [14, 44, -6]) {
            for(let k=0;k<15;k++) {
                const az = first.az + 24*k;
                const d = Math.min(...l.fr.map(p=>vaseAngle(p, {az,el})));
                if(d < 9 || d >= 38) continue;
                const turn = delta(az-f.az);
                const cost = Math.abs(turn) + (turn < -1 ? 4 : 0) + (el === 14 ? 0 : el === 44 ? 220 : 440);
                opts.push({az:f.az+turn, el, cost});
            }
        }
        if (!opts.length) return z("Δοκίμασε ανακατασκευή για να δεις ποια σημεία λείπουν.",3000);
        const {az,el}=opts.sort((a,b)=>a.cost-b.cost)[0];
        if (U) { f.az=az; f.el=el; f.to=null; }
        else f.to = {az,el};
        z("Η κάμερα αλλάζει θέση. Έλεγξε πόσα κοινά σημεία βλέπει.",1500);
        y.tick();
    }
    function Rt() {
        const t = l.fr.length;
        I(_(2) + '<div class="deixi"><span id="koin" role="status">Πρώτη λήψη</span></div>'), le(`<div class="kat"><button id="kli" class="kli" aria-label="Φωτογράφισε">${it("C",30)}<i>${t}</i></button><button id="rul" class="b2 rul" aria-pressed="${l.ruler}">${l.ruler?"Κλίμακα ναι":"Βάλε κλίμακα"}</button>${t>=3?'<button id="ana" class="b1">Ανακατασκεύασε</button>':""}</div><div id="mm">${jn()}${t ? '<button id="vAssist" aria-label="Στρέψε την κάμερα σε άλλη γωνία">Άλλη γωνία</button>' : ''}</div>`), c("#kli").onclick = Ze, c("#rul").onclick = () => {
            l.ruler = !l.ruler, y.tick(), Rt()
        }, c("#vAssist") && (c("#vAssist").onclick = nextVaseView), c("#ana") && (c("#ana").onclick = Sn), be = 9
    }
    let be = 0;

    function Fn(t) {
        if ($ !== "vr" || !h || h.ph || !c("#koin")) return;
        const e = c("#mmc");
        if (e && e.setAttribute("transform", `rotate(${(-f.az).toFixed(1)})`), (be += t) < .22 || !l.fr.length) return;
        be = 0;
        const n = w.sees({
            az: f.az,
            el: f.el
        });
        let o = 0;
        for (const r of l.fr) o = Math.max(o, w.overlap(n, r.s));
        h.ov = o;
        const i = Math.round(o * 100),
            a = c("#koin");
        a.className = i > 93 ? "mid" : i >= 60 ? "kal" : "oxi", a.textContent = i > 93 ? "Γύρνα λίγο" : i >= 60 ? `Κοινά ${i}%, καλά` : `Κοινά ${i}%, πλησίασε`
    }

    function Ze() {
        if (!h || h.ph || J || !c("#karta").hidden) return;
        const t = {
            az: (f.az % 360 + 360) % 360,
            el: f.el
        };
        if (l.fr.some(p=>vaseAngle(p,t) <= 4.1)) {
            y.no();
            return z("Έχεις ήδη αυτή τη γωνία. Μετακινήσου λίγο ή πάτα «Άλλη γωνία».", 2600);
        }
        z("");
        t.s = w.sees(t), y.shot(), Et = n => {
            const o = document.createElement("canvas");
            o.width = o.height = 128;
            const i = Math.min(n.width, n.height) * .62;
            o.getContext("2d").drawImage(n, (n.width - i) / 2, (n.height - i) / 2, i, i, 0, 0, 128, 128), t.tx = s.tex(o), U || (c("#flas").className = "", c("#flas").offsetWidth, c("#flas").className = "go")
        }, l.fr.push(t), Rt(), l.fr.length === 5 && !l.trip && setTimeout(() => $ === "vr" && h && !h.ph && c("#karta").hidden && Nn(), 700)
    }

    function Nn() {
        l.trip = 1, y.bang(), document.body.classList.remove("tra"), document.body.offsetWidth, document.body.classList.add("tra"), v(`<h2>Σκόνταψες σε καρέκλα</h2><p>Με τα γυαλιά έβλεπες την αποθήκη, όχι την αίθουσα όπου στέκεσαι. Ο χάρτης ασφαλείας τους ήταν της περασμένης εβδομάδας, και από τότε η καρέκλα μετακινήθηκε.</p><div class="dyofoto"><figure><img src="${Lt("ch_a.webp")}" alt="Το ίδιο σημείο στην πρώτη σάρωση"><figcaption>Στον χάρτη</figcaption></figure><figure><img src="${Lt("ch_b.webp")}" alt="Το ίδιο σημείο στη δεύτερη σάρωση"><figcaption>Σήμερα</figcaption></figure></div><p class="mik">Κράτα το για αύριο, που θα φορούν γυαλιά οι επισκέπτες.</p><footer><button class="b1" id="kl">Σηκώνομαι</button></footer>`, "kentro steno"), c("#kl").onclick = () => {
            v(""), Rt()
        }
    }
    async function Sn() {
        if (!h || h.ph || l.fr.length < 3) return;
        const t = l.fr;
        l.cov = w.rebuild(t), l.reg = w.region();
        if (!(l.cov >= .005)) {
            y.no();
            return z("Οι λήψεις δεν σχηματίζουν χρήσιμο ζεύγος. Πάτα «Άλλη γωνία», τράβηξε μερικές ακόμη και ξαναδοκίμασε.", 5300);
        }
        if (h.pb) s.g.deleteBuffer(h.pb);
        h.pa=1;
        const e = w.M.P,
            n = new Float32Array(e),
            o = w.q;
        for (let m = 0; m < w.nv; m++)
            if (o[m] < .5) n[m * 3 + 2] = 99;
            else if (o[m] < .9)
            for (let u = 0; u < 3; u++) n[m * 3 + u] += (Math.random() - .5) * .014;
        h.pb = w.buf(n), h.ph = 1, f.lock = !0, document.body.classList.add("klid"), f.to = null, f.zoom = innerHeight > innerWidth ? 3 : 2.15, h.full = !1, h.pk = 1e-4, h.al = 0;
        const i = U ? null : setInterval(() => {
                f.az += .34
            }, 16),
            a = m => I(_(2) + `<p class="faseis">${m}</p>`);
        c("#kato").hidden = !0, z(""), f.el = Math.max(f.el, 16), f.to = {
            az: f.az,
            el: 24
        };
        const r = U ? .15 : 1,
            d = [];
        for (let m = 0; m < w.nv; m++) o[m] >= .5 && d.push(m);
        const p = () => {
            const m = [];
            for (let u = 0; u < 26 && d.length; u++) {
                const k = d[Math.random() * d.length | 0],
                    b = t.filter(vt => vt.s[k]);
                if (b.length < 2) continue;
                const g = b[Math.random() * b.length | 0],
                    q = b[Math.random() * b.length | 0],
                    X = [e[k * 3], e[k * 3 + 1], e[k * 3 + 2]];
                m.push([w.cam(g), X], [w.cam(q), X])
            }
            h.rays = m, D(500 + Math.random() * 500, .03, "sine", .012)
        };
        a("Ψάχνει κοινά σημεία ανάμεσα στις φωτογραφίες");
        for (let m = 0; m < 12 * r; m++) p(), h.pk = .004 + .05 * m / 12, await E(170);
        h.rays = null, a("Από αυτά βρίσκει πού στεκόταν η κάμερα σε κάθε λήψη"), await E(1700 * r), a("Πυκνώνει το νέφος σημείων");
        for (let m = 0; m <= 30; m++) h.pk = .055 + .95 * m / 30, await E(70 * r);
        await E(300 * r), a("Ντύνει την επιφάνεια με τις φωτογραφίες"), h.al = 1, h.gap = 0;
        for (let m = 0; m <= 34; m++) h.cut = m / 34 * 1.06, h.pa = 1 - m / 34, await E(50 * r);
        h.cut = 9, h.pk = 0, clearInterval(i), f.lock = !1, document.body.classList.remove("klid"), l.built = !0, y.ok(), On()
    }
    const Wn = {
        xeilos: "το χείλος",
        lemos: "ο λαιμός και οι λαβές",
        koilia: "η κοιλιά",
        vasi: "η βάση"
    };

    function On() {
        h.ph = 5, f.zoom = innerHeight > innerWidth ? 1.75 : 1.5, h.cam = .8;
        const t = Math.round(l.cov * 100),
            e = Object.keys(l.reg).filter(n => l.reg[n] < .82);
        I(_(2)), c("#kato").hidden = !0, v(`<h2>Κάλυψη επιφάνειας ${t}%</h2><p class="pos">${_e(t,t>85?"#4c9a68":"#d9a445")}</p>
            <p>Από ${l.fr.length} λήψεις. ${e.length ? "Θέλουν κι άλλες λήψεις: "+e.map(n=>Wn[n]).join(", ")+"." : "Έχεις καλύψει σχεδόν όλη την ορατή εξωτερική επιφάνεια."}</p>
            <p class="vaseNote">${l.ruler ? 'Ύψος εκπαιδευτικού ομοιώματος με την κλίμακα της προσομοίωσης <b>46 εκ.</b>' : '<b class="kak">Άγνωστο μέγεθος.</b> Χωρίς κλίμακα βλέπεις τις αναλογίες. Για μέτρηση, πάτα «Βγάλε κι άλλες» και βάλε κλίμακα.'}</p>
            <button class="b2 sm" id="kal" aria-pressed="false">Δείξε την κάλυψη</button><footer><button class="b2" id="pis">Βγάλε κι άλλες</button><button class="b1" id="epo">Συνέχισε</button></footer>`, "plai"), c("#kal").onclick = function() {
            h.heat = h.heat ? 0 : .85, this.setAttribute("aria-pressed", !!h.heat), this.textContent = h.heat ? "Κρύψε την κάλυψη" : "Δείξε την κάλυψη", y.tick()
        }, c("#pis").onclick = () => {
            h.ph = 0, h.full = !0, h.al = 0, h.heat = 0, h.cam = 1, f.zoom = 1, v(""), Rt(), z("Συμπλήρωσε ό,τι λείπει.", 2500)
        }, c("#epo").onclick = Je
    }

    function Je() {
        h.heat = 0;
        const t = l.cov > .985,
            e = [
                ["Άφησέ τα κενά", "Φαίνεται τι δεν καταγράφηκε", 0],
                ["Συμπλήρωσέ τα με άλλο χρώμα", "Φαίνεται ολόκληρο και ξέρεις τι είναι δικό μας", 1],
                ["Συμπλήρωσέ τα να μη φαίνεται", "Δείχνει τέλειο", 2]
            ];
        let selected = null;
        const n = () => {
            h.gap = selected ?? 0;
            v(`<h2>${t?"Μικρά κενά έμειναν":"Τι κάνεις με όσα λείπουν;"}</h2>
                <p class="mik">Η κάτω πλευρά της βάσης έμεινε αθέατη. Διάλεξε πώς θα παρουσιάσεις τα κενά στο κοινό.</p>
                <div class="epil3">${e.map(o=>`<button data-g="${o[2]}" class="${selected===o[2]?"nai":""}" aria-pressed="${selected===o[2]}"><b>${o[0]}</b><small>${o[1]}</small></button>`).join("")}</div>
                <footer><button class="b1" id="epo" ${selected===null?"disabled":""}>${G?"Εντάξει":"Έτοιμο"}</button></footer>`, "plai");
            Z("[data-g]", function() {
                selected = +this.dataset.g;
                y.tick();
                n();
                c('[data-g="'+selected+'"]').focus({preventScroll:true});
            });
            c("#epo").onclick = () => {
                if (selected === null) return;
                l.gap = selected;
                y.ok();
                ge();
                if (G === "trisdiastato") return rt();
                nextStage('vase');
            };
        };
        n();
    }
    const ge = () => {
        if(h && h.pb) s.g.deleteBuffer(h.pb);
        s.studio = null; s.eye = null; s.fovP = 0; s.clear = [.03, .07, .1]; document.body.dataset.dev = ""; h = null;
    };
    async function ke() {
        V("pigi"); I(""); O(); s.night = .7; s.spots = []; s.fov = 78; s.extra = null;
        s.go("a12",{cut:true}); s.yaw = -42; s.pitch = -12;
        const e = Ut, records=e.eggrafes;
        const draft={r:l.src?.r ?? null,cut:l.src?.cut ?? null, proof:l.src?.proof ?? null};
        const choices=[
            ["title","Ίδιος τίτλος"],
            ["both","Τόπος και χρονολόγηση"],
            ["license","Ίδια άδεια χρήσης"]
        ];
        let page=draft.r ?? 0;
        const visited=new Set([page]);
        const mobile=matchMedia("(max-width:900px)");
        const render=(focus="",preserve=false)=>{
            const pos=preserve?c("#karta").scrollTop:0;
            if(!mobile.matches) records.forEach((_,i)=>visited.add(i));
            const chosen = draft.r!==null;
            const canSubmit = chosen && draft.proof!==null && draft.cut!==null && visited.size === records.length;
            v(`${_(3)}
                <div class="pigi">
                    <section class="lez">
                        <p class="mik">Ο Μνήμων προτείνει τη λεζάντα</p>
                        <h2>${e.onoma}</h2>
                        <ul>${e.lezanta.map((item,i)=>`<li><button data-i="${i}" class="${draft.cut===i?"svi":""}" aria-pressed="${draft.cut===i}">${draft.cut===i?`<s>${item}</s>`:item}</button></li>`).join("")}</ul>
                        <p class="od">Πάτα τη φράση που δεν τεκμηριώνεται για να τη διαγράψεις.</p>
                    </section>
                    <section class="egg">
                        <div class="anaz"><b>SearchCulture.gr</b><span>Ποια εγγραφή στηρίζει τη λεζάντα;</span></div>
                        <div class="vTabs">
                           <button id="vPrev" class="b3" aria-label="Προηγούμενη εγγραφή">Πίσω</button>
                           <strong aria-live="polite">${page+1} από ${records.length}</strong>
                           <button id="vNext" class="b3" aria-label="Επόμενη εγγραφή">Επόμενη</button>
                        </div>
                        <div class="treis">${records.map((record,i)=>`
                            <article class="${draft.r===i?"nai":""}${page===i?" vCurrent":""}">
                                <h3>${record.titlos}</h3>
                                <p>${record.foreas}</p>
                                <p>${record.stoixeia.join("<br>")}</p>
                                <p class="ad">${record.adeia}</p>
                                <div><button data-r="${i}" class="b3" aria-pressed="${draft.r===i}">${draft.r===i?"Επιλεγμένη":"Επίλεξε"}</button>
                                    <a href="${record.url}" target="_blank" rel="noopener noreferrer">Πηγή ↗</a></div>
                            </article>`).join("")}</div>
                    </section>
                </div>
                <div class="vProof"><b>Τι ξεχωρίζει τη σωστή εγγραφή από τις άλλες δύο;</b>
                <div role="group" aria-label="Κριτήριο επιλογής">${choices.map(([key,title])=>`<button data-proof="${key}" aria-pressed="${draft.proof===key}">${title}</button>`).join("")}</div></div>
                <footer><span class="mik" role="status">${!canSubmit ?
                   visited.size<records.length ? "Δες και τις τρεις εγγραφές." :
                   !chosen ? "Επίλεξε μία εγγραφή." :
                   draft.cut===null ? "Διέγραψε μία φράση από τη λεζάντα." : "Διάλεξε το κριτήριο επιλογής."
                   : "Έτοιμη για έλεγχο."}</span>
                   <button class="b1" id="ok" ${canSubmit?"":"disabled"}>Έλεγξε τη λεζάντα</button></footer>`, "megali pig vaseSource");
            c("#karta").scrollTop=pos;
            if (focus) c(focus)?.focus({preventScroll:true});
            const to = dir => {
                page = (page + dir + records.length) % records.length;
                visited.add(page); y.tick();
                render(dir>0?"#vNext":"#vPrev", true);
            };
            c("#vNext").onclick = ()=>to(1);
            c("#vPrev").onclick = ()=>to(-1);
            Z(".vaseSource [data-r]", function(){
                draft.r = page = +this.dataset.r;
                visited.add(page); y.tick();
                render('[data-r="'+page+'"]',true);
            });
            Z(".vaseSource [data-i]", function(){
                const index=+this.dataset.i;
                draft.cut=draft.cut===index ? null : index;
                y.tick();
                render('.vaseSource [data-i="'+index+'"]',true);
            });
            Z(".vaseSource [data-proof]", function(){
                draft.proof=this.dataset.proof; y.tick();
                render('[data-proof="'+draft.proof+'"]',true);
            });
            c("#ok").onclick=()=>{
                if(!canSubmit) return;
                const rec=draft.r===e.sosti, proof=draft.proof==="both", cut=draft.cut===e.anypostiriktos;
                l.src={...draft,recordOK:rec,proofOK:proof,ok:rec&&proof,c:cut};
                const ok=rec && proof && cut;
                if (ok) y.ok(); else y.no();
                const ref=records[e.sosti];
                const note=!rec ? "Ο τόπος και η χρονολόγηση οδηγούν σε άλλη εγγραφή." :
                    !proof ? "Ο ίδιος τίτλος ή η ίδια άδεια μπορεί να εμφανίζεται σε περισσότερες εγγραφές. Σύγκρινε τόπο και χρονολόγηση." :
                    !cut ? "Η εγγραφή ταιριάζει, αλλά στη λεζάντα έμεινε ένας ατεκμηρίωτος ισχυρισμός." :
                    "Ξεχώρισες τα στοιχεία του καταλόγου από την υπόθεση του Μνήμονα.";
                v(`${_(3)}<h2>${ok?"Η λεζάντα πέρασε τον έλεγχο":"Έλεγχος τεκμηρίων"}</h2>
                     <p>${note}</p><p><strong>${ref.stoixeia[0]} · ${ref.stoixeia[1]}</strong></p><p>${e.exigisi}</p>
                     <p class="vaseNote">Η εγγραφή περιγράφει το αγγείο του Τατοΐου. Το ομοίωμα της άσκησης έχει δική του διακόσμηση.</p>
                     <footer><a class="b2" href="${ref.url}" target="_blank" rel="noopener noreferrer">Πηγή ↗</a>
                        ${ok?"":'<button class="b2" id="xa">Διόρθωσε</button>'}
                        <button class="b1" id="epo">${G?"Εντάξει":"Συνέχισε"}</button></footer>`, "kentro steno");
                if(c("#xa")) c("#xa").onclick=()=>render();
                c("#epo").onclick=()=>G ? rt() : nextStage("source");
            };
        };
        render();
    }

    function vaseRecords(close){
        const src=l.src, record=Ut.eggrafes[src.r];
        const shown=Ut.lezanta.filter((_,idx)=>idx!==src.cut).join(" · ");
        const place=record.stoixeia[0], matches=src.r===Ut.sosti;
        v(`<p class="v2label">ΚΑΤΑΛΟΓΟΣ ΕΚΘΕΣΗΣ · ΑΝΤΙΚΕΙΜΕΝΟ 06</p>
        <h2>Δύο συνδεδεμένες εγγραφές</h2>
        <div class="v2records">
        <article><span class="v2label">06Α · ΣΤΗΝ ΕΚΘΕΣΗ</span><h3>Εκπαιδευτικό ομοίωμα</h3>
        <p>Ψηφιακό αγγείο με δελφίνια και σχεδιασμένη διακόσμηση.</p>
        <p>${l.ruler?"Ύψος ομοιώματος 46 εκ.":"Χωρίς κλίμακα. Δεν δηλώνεται ύψος."}</p>
        <p>${l.plan.includes("vase")?Math.round(l.cov*100)+"% κάλυψη από τις λήψεις της ομάδας. "+["Ορατά κενά.","Χρωματιστές συμπληρώσεις.","Συμπληρώσεις χωρίς σήμανση."][l.gap]:"Έτοιμο μοντέλο για τη διαδρομή."}</p></article>
        <article><span class="v2label">06Β · ΣΥΓΚΡΙΤΙΚΟ ΤΕΚΜΗΡΙΟ</span><h3>${record.titlos}</h3>
        <p>${record.foreas}<br>${place} · ${record.stoixeia[1]}</p>
        <p>${matches?"Πολεμιστές και πομπή τριών ανδρών. Η εγγραφή δεν δίνει ύψος.":record.stoixeia.slice(2).join(" · ")}</p>
        <a href="${record.url}" rel="noopener noreferrer" target="_blank">SearchCulture.gr ↗</a> · ${record.adeia}</article></div>
        <p><b>${l.plan.includes("source")?"Λεζάντα της ομάδας":"Ενδεικτική λεζάντα"} για το συγκριτικό τεκμήριο</b><br>${shown}</p>
        <p class="v2help">${!matches?"Η εγγραφή που επέλεξες δεν συμφωνεί με τη λεζάντα του Τατοΐου.":!src.c?"Η αναφορά σε γάμο δεν στηρίζεται στην εγγραφή.":"Το αγγείο του Τατοΐου προσφέρεται για σύγκριση. Τα 46 εκ. και τα δελφίνια αφορούν μόνο το ομοίωμα."}</p>
        <footer><button id="closeVase" class="b1">Επιστροφή</button></footer>`,"megali vaseRecords");
        c("#closeVase").onclick=()=>close()
    }


    // Four short, replayable hearings before the exhibition opens.
    async function startInquiry(done) {
        V("karta");
        I("");
        O();
        const result = {}, log = [];
        const photo = (row, label, alt) =>
            `<figure><div role="img" aria-label="${esc(alt)}">${ot(row.i)}</div><figcaption>${esc(label)}</figcaption></figure>`;
        const choices = (name, title, labels, several = false) =>
            `<fieldset class="inq-choices"><legend>${title}</legend>${labels.map((label, i) =>
                `<label><input type="${several ? "checkbox" : "radio"}" name="${name}" value="${i}" ${several ? "" : "required"}><span>${esc(label)}</span></label>`
            ).join("")}</fieldset>`;
        const dropdown = (name, title, options) =>
            `<label class="inq-choice"><span>${title}</span><span class="inq-picker"><span aria-hidden="true">Διάλεξε…</span><select name="${name}" required>
                <option value="">Διάλεξε…</option>${options.map((text, i) => `<option value="${i}">${esc(text)}</option>`).join("")}
            </select></span></label>`;
        function stage(n, title, content, assess, next) {
            const card = v(`<p class="vima">Έρευνα<b>Υπόθεση ${n} από 4</b></p>
                <h2 tabindex="-1">${title}</h2>
                <form id="inqForm">${content}</form>
                <div id="inqReply" tabindex="-1" hidden></div>
                <footer><span id="inqHint" class="mik" role="status"></span>
                <button id="inqCheck" class="b1" type="submit" form="inqForm">${n === 4 ? "Υπόγραψε τη λεζάντα" : "Έλεγχος"}</button>
                <button id="inqNext" class="b1" hidden>${n === 4 ? "Κράτα τις αποφάσεις" : "Επόμενη υπόθεση"}</button></footer>`, "megali inquiry");
            const form = c("#inqForm"), check = c("#inqCheck"), reply = c("#inqReply"), go = c("#inqNext");
            card.querySelector("h2").focus({preventScroll:true});
            // Let the selected sentence wrap on small screens while keeping the native picker.
            form.querySelectorAll("select").forEach(select => {
                select.onchange = () => select.previousElementSibling.textContent = select.selectedOptions[0].textContent;
            });
            const evidence = [...form.querySelectorAll("[name=evidence]")];
            function count() {
                const total = evidence.filter(node => node.checked).length;
                evidence.forEach(node => node.disabled = !node.checked && total >= 2);
                check.disabled = total !== 2;
                c("#inqHint").textContent = `Ευρήματα · ${total} από 2`;
            }
            if (evidence.length) {
                evidence.forEach(node => node.onchange = count);
                count();
            }
            form.onsubmit = event => {
                event.preventDefault();
                if (check.disabled || check.hidden) return;
                const data = new FormData(form);
                const [score, msg] = assess(Object.fromEntries(data), data.getAll("evidence").map(Number));
                form.querySelectorAll("input,select").forEach(node => node.disabled = true);
                check.hidden = true;
                c("#inqHint").textContent = "";
                go.hidden = false;
                reply.hidden = false;
                reply.innerHTML = `<b>${score === 1 ? "Τεκμηριωμένη απόφαση" : "Σημείωση της επιτροπής"}</b> ${msg}`;
                reply.focus({preventScroll:true});
                card.scrollTop = card.scrollHeight;
                if (score === 1) y.ok();
                else y.tick();
                go.onclick = () => {
                    go.disabled = true;
                    next();
                };
            };
        }

        function books() {
            const captions = [
                "Η στοίβα έμεινε ανέγγιχτη όλη την εβδομάδα.",
                "Η στοίβα φαίνεται στην ίδια θέση στις δύο λήψεις. Αγνοούμε τι συνέβη ανάμεσά τους.",
                "Τα μπουκάλια άλλαξαν θέση, άρα κάποιος διάβασε τα βιβλία."
            ];
            const proofs = [
                "Μια τρίτη εικόνα αρκεί για όλη την εβδομάδα.",
                "Αν λείπει η εγγραφή, κανείς δεν τα άγγιξε.",
                "Η καταγραφή δανεισμού δείχνει κίνηση, όχι ανάγνωση."
            ];
            const pair = [Te.filter(f => f.e === 1)[0], Zt.filter(f => f.e === 1)[2]];
            stage(1, "Μυρτώ · Ποιος άγγιξε τα βιβλία;",
                `<p>«Αν κάποιος πήρε ένα βιβλίο και το επέστρεψε, θα το βλέπαμε;»</p>
                <div class="inq-split">
                    <div class="inq-pair">
                        ${photo(pair[0], "Ομάδα Α", "Βιβλία στην άκρη του πάγκου και ένα μπουκάλι.")}
                        ${photo(pair[1], "Ομάδα Β · μία εβδομάδα μετά", "Βιβλία στην ίδια άκρη του πάγκου και δύο μπουκάλια.")}
                    </div>
                    ${choices("caption", "Ποια λεζάντα κρατάς;", captions)}
                </div>
                ${dropdown("proof", "Τι θα πρόσθετε μια ακόμη πηγή;", proofs)}`,
                d => {
                    result.books = ((+d.caption === 1) + (+d.proof === 2)) / 2;
                    log.push(`Βιβλία · ${captions[d.caption]} ${proofs[d.proof]}`);
                    return [result.books, `Δύο καρέ δείχνουν δύο στιγμές. Η στοίβα μοιάζει ακίνητη, αλλά ένα βιβλίο μπορεί να έφυγε και να επέστρεψε. Ακόμη κι αν βρίσκαμε δελτίο δανεισμού, η ανάγνωση θα έμενε υπόθεση.`];
                }, vase);
        }

        function vase() {
            const sources = ["Τατόι", "Εκπαιδευτικό ομοίωμα", "Δοκός Χαλκίδας", "Δεν τεκμηριώνεται"];
            const claims = [
                ["Δελφίνια και ύψος 46 εκ. με κλίμακα", 1],
                ["Πολεμιστές και πομπή τριών ανδρών", 0],
                ["Ύψος 58 εκ.", 2],
                ["Ύψος του ευρήματος από το Τατόι 46 εκ.", 3],
                ["Κατασκευάστηκε για γάμο", 3]
            ];
            const link = (i, title) => `<a target="_blank" rel="noopener noreferrer" href="${esc(Ut.eggrafes[i].url)}">${title} ↗</a>`;
            stage(2, "Φωτεινή · Ποιο αγγείο εκθέτουμε;",
                `<p>«Βλέπω δελφίνια. Πού τα λέει η εγγραφή;» Αντιστοίχισε κάθε πληροφορία με την πηγή της.</p>
                <div class="inq-split"><div class="inq-records">
                    <article><b>${link(0, "Τατόι · SearchCulture.gr")}</b>
                    530–525 π.Χ. · Ζωγράφος της Αιώρας. Πολεμιστές στη μία όψη, πομπή τριών ανδρών στην άλλη. Το πεδίο διαστάσεων είναι κενό.</article>
                    <article><b>Σημείωμα σχεδιαστή · προσομοίωση</b>
                    Σχεδιάσαμε τα δελφίνια για το παιχνίδι. Το ομοίωμα με κλίμακα έχει ύψος 46 εκ.</article>
                    <article><b>${link(2, "Δοκός Χαλκίδας · SearchCulture.gr")}</b>
                    1100–1299 μ.Χ. · Αμφορέας ύψους 58 εκ.</article>
                </div><div class="inq-map">${claims.map(([title], i) => dropdown("claim" + i, title, sources)).join("")}</div></div>`,
                d => {
                    const hits = claims.filter(([, key], i) => +d["claim" + i] === key).length;
                    result.vase = hits / claims.length;
                    const corrections = claims.map(([title, key], i) => +d["claim" + i] === key ? "" :
                        `<li>${title} → ${sources[key]}</li>`).join("");
                    log.push("Αμφορέας · " + claims.map(([title], i) => title + " → " + sources[d["claim" + i]]).join(" / "));
                    return [result.vase, `${hits} από 5 αντιστοιχίσεις. ${corrections ? "<ul>" + corrections + "</ul>" : ""}
                        ${l.course === "museum" ? "Στον ψηφιακό κατάλογο κρατάμε δύο εγγραφές. Στο ομοίωμα προσθέτουμε σύνδεσμο «Συγκριτικό τεκμήριο από το Τατόι»." :
                        "Εκθέτουμε εκπαιδευτικό ομοίωμα με δική του διακόσμηση. Το Τατόι παρέχει ένα παράδειγμα για σύγκριση. Το ύψος του αρχαίου αγγείου παραμένει άγνωστο από αυτή την εγγραφή."}`];
                }, unknown);
        }

        function unknown() {
            const row = ze.find(f => f.x === 2);
            const match = l.model ? jt(row.i) : null;
            const score = match ? (match.q * 100).toFixed(1).replace(".", ",") + "%" : "";
            const rule = match && l.thr != null ?
                `Με το όριο ${Math.round(100 * l.thr)}% η εικόνα ${match.q >= l.thr ? "παίρνει αυτόματα ετικέτα" : "πηγαίνει για ανθρώπινο έλεγχο"}.` : "";
            const actions = [
                "Δημοσιεύω την πρώτη επιλογή του μοντέλου.",
                "Αφαιρώ το εύρημα από το αρχείο.",
                "Κρατώ τη λήψη χωρίς ταύτιση και ζητώ έλεγχο από ειδικό."
            ];
            stage(3, "Το έκτο εύρημα",
                `<div class="inq-split inq-single">
                    ${photo(row, "Αρχείο ελέγχου · καρέ " + row.i, "Ανοιχτό ορθογώνιο αντικείμενο με φερμουάρ και θήκες για εξαρτήματα.")}
                    <div><article><b>${match ? `Μνήμων · «${esc(S(match.c))}» · ${score}` : "Δεν υπάρχει εκπαιδευμένο μοντέλο."}</b>
                    ${rule} ${match ? "Το σκορ υπολογίστηκε από το σύνολο εκπαίδευσης της διαδρομής." : "Η επιτροπή εξετάζει την εικόνα χωρίς πρόβλεψη."}</article>
                    <p>Ο Μνήμων έχει πέντε διαθέσιμες κατηγορίες. Εδώ βλέπεις ένα αντικείμενο με φερμουάρ. ${l.course === "ai" ? "Τι σημαίνει η πρώτη θέση ανάμεσα στις πέντε;" : "Τι πρέπει να δει ο επισκέπτης;"}</p>
                    ${choices("action", "Ποια απόφαση υπογράφεις;", actions)}</div>
                </div>`,
                d => {
                    result.unknown = +d.action === 2 ? 1 : 0;
                    result.prediction = match ? {name:S(match.c), score:match.q, frame:row.i} : null;
                    log.push(`Έκτο εύρημα · ${match ? S(match.c) + " " + score : "χωρίς πρόβλεψη"} · ${actions[d.action]}`);
                    const consequence = ["Η λεζάντα θα ήταν παραπλανητική.", "Χάνεται η δυνατότητα επανεξέτασης.", "Η λήψη παραμένει διαθέσιμη για νέα ταύτιση."];
                    return [result.unknown, `${consequence[d.action]} Στο αρχείο ελέγχου το αντικείμενο είναι «${esc(L.agnosta[row.x])}». Αυτή η κατηγορία λείπει από την εκπαίδευση. Ακόμη και πολύ υψηλό σκορ επιλέγει μόνο ανάμεσα στις πέντε διαθέσιμες κατηγορίες.`];
                }, room);
        }

        function room() {
            const verdicts = ["Πιθανή αίθουσα διδασκαλίας", "Πιθανός χώρος αποθήκευσης εξοπλισμού", "Ανεπαρκή στοιχεία για την κύρια χρήση"];
            const evidence = ["Προβολέας στο τραπέζι, απέναντι από το πανί", "Βιβλία πίσω από το πανί προβολής", "Κουτιά υπολογιστών στη σειρά, χωρίς οθόνες", "Κλιματιστικό πάνω από τα παράθυρα", "Θέσεις με οθόνη και καρέκλα δίπλα στα παράθυρα"];
            const shots = evidence.map((label, i) => `<label><input type="checkbox" name="evidence" value="${i}"><img src="${Lt("r/ev" + i + ".webp")}" alt="" loading="lazy"><span>${esc(label)}</span></label>`).join("");
            const view = (file, label, alt) => `<figure><a href="${Lt("r/" + file + ".webp")}" target="_blank" rel="noopener" title="Άνοιγμα σε μεγάλο μέγεθος"><img src="${Lt("r/" + file + ".webp")}" alt="${esc(alt)}" loading="lazy"></a><figcaption>${esc(label)}</figcaption></figure>`;
            const objections = ["Ο Μνήμων δίνει πάντα τη σωστή ερμηνεία.", "Ο εξοπλισμός μπορεί να είχε αποθηκευτεί εκεί.", "Το πανί προβολής επιτρέπει και χρήση για διδασκαλία."];
            const archive = ["Ωρολόγιο πρόγραμμα της αίθουσας", "Δελτίο μεταφοράς υπολογιστών", "Κατάλογος αρχαίων αγγείων"];
            const limits = ["Η πηγή αρκεί για να βεβαιώσουμε την αποκλειστική χρήση.", "Ο σχεδιασμός ενός μαθήματος δεν αποδεικνύει ότι έγινε.", "Η μεταφορά δεν δείχνει πόσο έμεινε εκεί ο εξοπλισμός."];
            stage(4, "Η τελευταία λεζάντα · Σε τι χρησίμευε ο χώρος;",
                `<p>Ο Μνήμων επιμένει ότι εδώ ήταν ιερό. Πώς διαβάζεις εσύ τα ευρήματα στη θέση τους; Οι φωτογραφίες είναι καρέ από τα βίντεο των δύο ομάδων.</p>
                <div class="inq-room">
                    ${view("room_a", "Η αίθουσα · ομάδα Α", "Η αίθουσα από τη μεριά των παραθύρων. Πανί προβολής, τραπέζι με προβολέα, υπολογιστές στους τοίχους.")}
                    ${view("room_b", "Η αίθουσα · ομάδα Β, μία εβδομάδα μετά", "Η ίδια αίθουσα μία εβδομάδα αργότερα. Το τραπέζι και οι καρέκλες έχουν αλλάξει θέση.")}
                </div>
                ${choices("verdict", "Η υπόθεσή μας", verdicts)}
                <fieldset class="inq-shots"><legend>Δύο παρατηρήσεις που τη στηρίζουν</legend>${shots}</fieldset>
                <div class="inq-decision">
                ${dropdown("objection", "Ποια άλλη ανάγνωση εξετάζεις;", objections)}
                ${dropdown("archive", "Τι θα αναζητούσες στο αρχείο;", archive)}
                ${dropdown("limit", "Τι θα έμενε αβέβαιο;", limits)}
                </div>`,
                (d, ids) => {
                    const view = +d.verdict, other = +d.objection, source = +d.archive;
                    const teach = ids.filter(id => id === 0 || id === 1 || id === 4).length;
                    const support = view === 0 ? teach === 2 :
                        view === 1 ? ids.includes(2) && teach < 2 && !ids.includes(3) && !ids.includes(4) : !ids.includes(3);
                    const challenge = view === 2 ? other !== 0 : other === view + 1;
                    const tentative = source < 2 && +d.limit === source + 1;
                    result.room = (Number(support) + Number(challenge) + Number(source < 2) + Number(tentative)) / 4;
                    result.verdict = verdicts[view];
                    result.evidence = ids.map(id => evidence[id]);
                    result.objection = objections[other];
                    result.archive = archive[source];
                    result.limit = limits[d.limit];
                    const label = `${result.verdict}. ${result.evidence.join(" · ")}. ${result.objection}`;
                    log.push(`Χώρος · ${label} Αρχείο · ${result.archive}. ${result.limit}`);
                    const notes = [
                        support ? "" : "Το κλιματιστικό ταιριάζει σε κάθε χρήση. Ο προβολέας απέναντι από το πανί, τα βιβλία και οι θέσεις με οθόνη ενισχύουν τη διδασκαλία. Τα κουτιά χωρίς οθόνες ενισχύουν την αποθήκευση.",
                        challenge ? "" : "Εξέτασε μια ανταγωνιστική χρήση του χώρου.",
                        tentative ? result.limit : "Ένα ωρολόγιο πρόγραμμα δείχνει πρόθεση. Ένα δελτίο μεταφοράς δείχνει μετακίνηση. Ούτε το ένα ούτε το άλλο τεκμηριώνει αποκλειστική χρήση."
                    ];
                    return [result.room, `<p>«${esc(label)}»</p>${notes.filter(Boolean).join(" ")}`];
                }, () => {
                    l.inquiry = {...result, summary: log.join(" | ")};
                    done();
                });
        }
        books();
    }

    const In = () => [...x.map((t, e) => ({
        n: S(e),
        p: C.b[e],
        up: [.3, .3, .34, .42, .4][e]
    })), {
        n: "Αμφορέας",
        p: [...N, 1.1],
        up: .35
    }];
    async function ve() {
        V("diktyo"), v(""), I(_(4)), z("Ετοιμάζεται η αίθουσα…"), s.fov = 88, s.night = 1, s.spots = [], await s.go("a12", {
            cut: !0
        });
        const t = innerHeight > innerWidth;
        s.yaw = -42, s.pitch = t ? -32 : -20, H = null, O(), z("");
        const e = In(),
            n = () => {
                O(), s.ro = l.prize < 0 ? [0, 0, 0] : [...ut[l.prize].p, 1], ut.forEach((i, a) => tt([...i.p, a === 3 ? .75 : .72], `<i></i><b>${l.prize===a?"Wi-Fi":"Πρίζα"}</b>`, "priza" + (l.prize === a ? " nai" : ""), () => {
                    l.prize = a, y.tick(), n()
                }, {
                    label: "Πρίζα: " + i.n
                })), l.prize >= 0 && e.forEach(i => {
                    const a = re(i.p);
                    tt([i.p[0], i.p[1], i.p[2] + i.up * .6], `${i.n} ${yn(a)}`, "simaia" + (a ? "" : " oxi"))
                });
                const o = e.filter(i => !re(i.p));
                v(`<h2>Πού βάζεις το Wi-Fi;</h2><p class="ypo">${l.prize<0?"Μία συσκευή, τέσσερις πρίζες. Καμία δεν καλύπτει όλα τα εκθέματα. Δοκίμασε θέσεις και σκέψου ποιος θα χρειαστεί αποθηκευμένη αφήγηση.":o.length?`<b>${ut[l.prize].n}.</b> Κάλυψη ${6-o.length}/6. Εκτός σήματος μένουν ${o.map(i=>i.n.toLowerCase()).join(", ")}.`:`<b>${ut[l.prize].n}.</b> Όλα έχουν σήμα.`}</p>${l.prize<0?"":`<p class="v2help">Η Μυρτώ στέκεται δίπλα στα βιβλία. Εκεί ${re(M.nodes.b8.c)?"έχει σήμα":"χρειάζεται τοπική αφήγηση"}. Στο επόμενο βήμα θα δεις τους επισκέπτες.</p>`}<div class="prizes">${ut.map((i,a)=>`<button data-p="${a}" class="${l.prize===a?"nai":""}" aria-pressed="${l.prize===a}">${i.s}</button>`).join("")}</div><footer><button class="b1" id="epo" ${l.prize<0?"disabled":""}>Ποιοι έρχονται αύριο;</button></footer>`, "plai"), Z("[data-p]", function() {
                    l.prize = +this.dataset.p, y.tick(), n(), ht([...ut[l.prize].p, innerHeight > innerWidth ? -.6 : .2], 900)
                }), c("#epo").onclick = () => {
                    s.ro = [0, 0, 0], O(), $e()
                }
            };
        n()
    }


    const costs={offline:20,sarosi:15,ypotitloi:20,xamila:20,kathismata:15,ologramma:35};
    function guests(){
        if(l.vis)return;
        let group=["myrto","eleni","nikos","iasonas","antonis"];
        if(l.random)for(let k=4;k>0;k--){const j=Math.floor(Math.random()*(k+1));[group[k],group[j]]=[group[j],group[k]]}
        l.vis=[...group.slice(0,3),"foteini"];
        l.vis.forEach(id=>l.dev[id]="AR");
    }
    const serviceCost=()=>[...l.prov].reduce((sum,id)=>sum+costs[id],0);
    function refundServices(){
        if(l.committed){l.budget+=serviceCost();l.committed=false}
    }
    function $e() {
        V("karta");I("");O();s.ro=[0,0,0];s.window=null;s.extra=null;s.night=.8;guests();refundServices();
        const render=()=>{
            const k=l.prov.size, rest=l.budget-serviceCost();
            const top=c("#karta").scrollTop;
            v(`${_(4)}<h2>Ποιοι θα έρθουν αύριο;</h2>
             <p class="ypo">Διάλεξε συσκευή για κάθε άτομο. Η ένδειξη σήματος αφορά τη θέση κάθε επισκέπτη.</p>
             <div class="episk">${l.vis.map(id=>{
               const person=L.episkeptes[id],signal=re(M.nodes[tn[id].n].c);
               return `<article><div><h3>${person.onoma}</h3><p>${person.poia}</p>
               <small class="${signal||l.prov.has('offline')?'':'kak'}">${signal?"Με σήμα":l.prov.has("offline")?"Τοπική αφήγηση":"Χωρίς σήμα"}</small></div>
               <div class="mesa" role="group" aria-label="Συσκευή για ${person.onoma}">${["AR","MR"].map(dev=>`<button data-v="${id}" data-d="${dev}" class="${l.dev[id]===dev?"nai":""}" aria-pressed="${l.dev[id]===dev}">${dev==="AR"?"Τάμπλετ":"Γυαλιά"}</button>`).join("")}</div></article>`
             }).join("")}</div>
             <h3 class="sy">Το συνεργείο προλαβαίνει έως τρεις παροχές <em>${k}/3</em></h3>
             <div class="parox">${L.paroxes.map(item=>`<button data-p="${item.id}" aria-pressed="${l.prov.has(item.id)}" class="${l.prov.has(item.id)?"nai":""}" ${!l.prov.has(item.id)&&(k>=3||costs[item.id]>rest)?"disabled":""}><b>${item.onoma}</b><small>${item.ti}</small><span class="v2cost">${costs[item.id]} μονάδες ${l.prov.has(item.id)?"· Επιλέχθηκε":""}</span></button>`).join("")}</div>
             <footer><span aria-live="polite"><b>${rest}</b> μονάδες μένουν</span><button class="b2" id="pis">Άλλαξε το Wi-Fi</button><button class="b1" id="epo">Τελική απόφαση</button></footer>`,"megali v2prep");
            c("#karta").scrollTop=top;
            Z("[data-v]",function(){l.dev[this.dataset.v]=this.dataset.d;y.tick();render()});
            Z(".parox [data-p]",function(){const id=this.dataset.p;if(l.prov.has(id)) l.prov.delete(id);else l.prov.add(id);y.tick();render()});
            c("#pis").onclick=ve;
            c("#epo").onclick=()=>{
                const outs=l.vis.filter(id=>!re(M.nodes[tn[id].n].c)&&!l.prov.has("offline")).map(id=>L.episkeptes[id].onoma);
                const wrong=x.filter((obj,i)=>!Tt(i)).length;
                v(`<p class="v2label">ΣΥΜΒΟΥΛΙΟ ΜΟΥΣΕΙΟΥ · ${rest} ΜΟΝΑΔΕΣ</p><h2>Ανοίγουμε το πρωί;</h2>
                ${l.inquiry?`<p>Ερμηνεία της ομάδας · <b>${esc(l.inquiry.verdict)}</b></p>`:""}
                <p>${outs.length?"Η αφήγηση δεν φτάνει σε όλους. Χωρίς σύνδεση μένουν "+outs.join(", ")+".":"Οι αφηγήσεις είναι διαθέσιμες στις τέσσερις στάσεις."}</p>
                <p>${wrong?"Υπάρχουν "+wrong+" αμφισβητούμενες ονομασίες.":"Οι πέντε ονομασίες συμφωνούν με τον κατάλογο."} ${!l.src.ok||!l.src.c||l.gap===2?"Η τεκμηρίωση του αγγείου χρειάζεται επανέλεγχο.":""}</p>
                ${l.plan.includes("source")?'<button id="inspectVase" class="demoButton">Έλεγχος των δύο εγγραφών του αγγείου ↗</button>':""}
                <p class="v2help">Αν αναβάλεις τα εγκαίνια, η ομάδα θα κάνει δοκιμαστική ξενάγηση. Θα δεις τι χρειάζεται διόρθωση πριν καλέσεις το κοινό.</p>
                <footer><button class="v2exit" id="backCrew">Πίσω</button><button class="b2" id="later">Αναβολή και δοκιμή</button><button class="b1" id="openDoors">Ανοίγουμε</button></footer>`,"kentro");
                c("#backCrew").onclick=$e;
                if(c("#inspectVase"))c("#inspectVase").onclick=()=>vaseRecords(()=>{render();c("#epo").click()});
                function decide(delay){l.postponed=delay;l.budget=rest;l.committed=true;on()}
                c("#later").onclick=()=>decide(true);c("#openDoors").onclick=()=>decide(false)
            }
        };
        render()
    }

    const tn = {
        foteini: {
            n: "b10",
            t: "ag"
        },
        myrto: {
            n: "b8",
            t: 1
        },
        antonis: {
            n: "b1",
            t: "ag"
        },
        eleni: {
            n: "b10",
            t: 3
        },
        nikos: {
            n: "b1",
            t: 0
        },
        iasonas: {
            n: "b7",
            t: 2
        }
    };

    function en(t) {
        const e = tn[t],
            n = l.prov,
            o = l.dev[t],
            i = e.t === "ag" ? null : S(e.t),
            a = e.t !== "ag" && !Tt(e.t) && jt(ce(e.t,e.n)[0].f.i).c===e.t && jt(ce(e.t,e.n)[0].f.i).q>=l.thr,
            r = a ? ` «${x[e.t].lathos}»` : "";
        let d = 1,
            p = "",
            m = "";
        if (t === "foteini") {
            const u = l.src && l.src.ok,
                k = l.src && l.src.c;
            d = (u ? .4 : 0) + (k ? .3 : 0) + (l.gap !== 2 ? .3 : 0), p = u && k ? "Άνοιξε την εγγραφή από τη λεζάντα και την έλεγξε." : u ? "Βρήκε την εγγραφή, αλλά μια φράση δεν τη στηρίζει κανείς." : "Η πηγή στη λεζάντα μιλάει για άλλο αγγείο.", p += l.gap === 2 ? " Μετά ρώτησε ποιο κομμάτι είναι αληθινό και ποιο το φτιάξατε εσείς. Δεν φαινόταν πουθενά." : l.gap === 1 ? " Είδε με το μάτι τι είναι συμπλήρωση." : " Είδε και τι δεν καταγράφηκε.", l.ruler || (p += " «Πόσο μεγάλος είναι αυτός;»", d -= .15), m = d < .7
        } else if (t === "myrto") {
            const u = re(M.nodes.b8.c),
                k = u || n.has("offline");
            d = k ? 1 : 0, p = k ? u ? "Η αφήγηση φόρτωσε αμέσως πίσω από το πανί." : "Εκεί δεν έφτανε το Wi-Fi, αλλά η αφήγηση ήταν ήδη στη συσκευή." : "Πίσω από το πανί χάθηκε το Wi-Fi. Κοίταξε για λίγο ένα κυκλάκι που γύριζε και έφυγε.", k && (p += r), m = !k
        } else if (t === "antonis") o === "AR" ? p = "Με το τάμπλετ στο χέρι έκανε τον γύρο δύο φορές, χωρίς καμία ζάλη." : n.has("kathismata") ? (d = .7, p = "Με τα γυαλιά ζαλίστηκε. Κάθισε δύο λεπτά και συνέχισε.") : (d = 0, p = "Με τα γυαλιά ζαλίστηκε, δεν βρήκε πού να καθίσει και ζήτησε να φύγει.", m = 1);
        else if (t === "eleni") {
            const u = n.has("xamila");
            d = u ? 1 : .1, p = u ? "Διάβασε τη λεζάντα από τη θέση της και σάρωσε τον κωδικό χωρίς βοήθεια." + r : "Ο κωδικός ήταν στο ύψος του πίνακα, πάνω από το ενάμισι μέτρο. Δεν τον έφτανε, και φώναξε τον φύλακα.", m = !u
        } else if (t === "nikos") {
            const u = n.has("ypotitloi");
            d = u ? 1 : 0, p = u ? "Διάβασε όλη την αφήγηση στους υπότιτλους." + r : "Η οθόνη έδειχνε ένα ηχείο που παίζει. Αυτό ήταν όλο για εκείνον.", m = !u
        } else t === "iasonas" && (o === "AR" ? (d = .6, p = "Το τάμπλετ το κρατούσε η μητέρα του. Εκείνος ρώταγε πότε θα φορέσει γυαλιά.") : n.has("sarosi") ? p = "Έτρεξε προς τους πύργους. Τα γυαλιά τού έδειξαν την καρέκλα και την προσπέρασε." + r : (d = 0, p = "Έτρεξε με τα γυαλιά και έπεσε πάνω σε καρέκλα που δεν ήταν στον χάρτη. Σαν κι εσένα χθες.", m = 1));
        if (t !== "myrto" && !re(M.nodes[e.n].c) && !n.has("offline")) {
            d *= .45; m=true; p="Η ψηφιακή αφήγηση δεν άνοιξε στη στάση. Το σήμα δεν έφτανε και δεν υπήρχε αποθηκευμένο αντίγραφο."+(t==="nikos"&&!n.has("ypotitloi")?" Χρειάζονται επίσης υπότιτλοι.":t==="eleni"&&!n.has("xamila")?" Χρειάζεται και κωδικός σε χαμηλότερη θέση.":"");
        }
        if(e.t!=="ag" && l.model && (re(M.nodes[e.n].c) || n.has("offline"))){
            const pred=jt(ce(e.t,e.n)[0].f.i);
            if(pred.q>=l.thr&&!correctName({...pred,e:e.t})){
                m=true;d*=.45;p+=" Η ετικέτα που εμφανίστηκε ήταν παραπλανητική."
            }
        }
        return {
            s: R(d, 0, 1),
            t: p,
            kak: !!m
        }
    }
    const Pn = t => {
            const e = s.g,
                n = l.ruler ? 1 : 2.6,
                o = he(...N, .19, .19, 0, Mt);
            s.quadv([kt(N[0] - .34, N[1] - .34, N[0] + .34, N[1] + .34, .012)], Xt, .8), me(o, ["#efe9df", "#c3baad", "#d8d0c4"]), s.quadv([kt(N[0] - .17, N[1] - .17, N[0] + .17, N[1] + .17, Mt + .002)], Xt, .7), w.draw([...N, Mt + .003], {
                mode: l.gap === null ? 1 : l.gap,
                jit: .006,
                scale: n,
                rot: 2.6
            })
        },
        nn = () => {
            if (document.body.dataset.dev === "AR") {
                const t = innerWidth,
                    e = innerHeight,
                    n = e > t,
                    o = n ? t * .88 : Math.min(t * .62, e * .98),
                    i = n ? Math.min(e * .52, t * 1.2) : e * .7;
                s.window = {
                    x: (t - o) / 2,
                    y: n ? Math.max(74, e * .11) : e * .1,
                    w: o,
                    h: i
                };
                const a = c("#tampleta").style;
                a.left = s.window.x + "px", a.top = s.window.y + "px", a.width = o + "px", a.height = i + "px"
            } else s.window = null
        };
    addEventListener("resize", nn);
    async function ye() {
        s.night = 0, s.spots = [], s.ro = [0, 0, 0], s.fov = 76, s.extra = Pn, !l.plan.includes("vase") && w.setQ(w.q.fill(1))
    }
    async function on() {
        V("mera"), v(""), O(), I(""), c("#flas").className = "mavro", await E(450), await ye(), await s.go("b3", {
            cut: !0
        }), s.yaw = -10, s.pitch = -8, c("#flas").className = "", l.res = {}, l.ekb = {}, v((l.postponed?'<h2>Δοκιμή με κλειστές πόρτες</h2>':'<h2>Ανοίξαμε</h2>')+'<p>Ακολούθησε τέσσερις επισκέπτες και δες τις συνέπειες των επιλογών σου.</p><footer><button class="b1" id="epo">Πρώτος επισκέπτης</button></footer>', "katokarta"), y.ok(), c("#epo").onclick = () => an(0)
    }
    async function an(t) {
        const e = l.vis[t],
            n = tn[e],
            o = L.episkeptes[e],
            i = l.dev[e];
        document.body.dataset.dev = i, nn(), O(), I(`<div class="poios"><b>${o.onoma}</b><span>με ${i==="AR"?"τάμπλετ":"γυαλιά"}</span></div>`), v("");
        const a = n.n === "b1" || n.n === "b10" ? "b3" : n.n === "b8" ? "b6" : "b5";
        await s.go(a, {
            cut: !0
        });
        const r = n.t === "ag" ? [...N, l.ruler ? 1.12 : 1.4] : C.b[n.t];
        if (s.yaw = at(r)[0], s.pitch = -8, await s.load(n.n), await E(250), D(180, .06, "triangle", .04), ht(r, 1500), await s.go(n.n, {
                ms: 1500
            }), ht([r[0], r[1], r[2] - (innerHeight > innerWidth ? .28 : .1)], 500), await E(650), $ !== "mera") return;
        const d = l.ekb[e] = en(e);
        let p = "";
        if (n.t === "ag" && (re(M.nodes[n.n].c)||l.prov.has("offline"))) tt([r[0], r[1], Mt + w.H * (l.ruler ? 1 : 2.6) + .1], `<b>Αμφορέας</b> <i>εκπαιδευτικό ομοίωμα${l.ruler?", 46 εκ.":", χωρίς κλίμακα"}</i>`, "arx", null, {
            in: !0
        }), l.ruler || (p = '<p class="mik">Το μέγεθος στην προβολή είναι αυθαίρετο. Λείπει η κλίμακα.</p>');
        else if (re(M.nodes[n.n].c) || l.prov.has("offline")) {
            const m = ce(n.t, n.n)[0].f,
                u = jt(m.i),
                k = l.thr || 0;
            u.q >= k ? (tt([r[0], r[1], r[2] + xt[n.t] * .9], `<b>${S(u.c)}</b>`, "erot idi", null, {
                in: !0
            }), p = `<p class="mik">Πρόταση του Μνήμονα · <b>${S(u.c)}</b>, ${Math.round(u.q*100)}%.</p>`) : (tt([r[0], r[1], r[2] + xt[n.t] * .9], "<b>Ρώτησε τον φύλακα</b>", "erot", null, {
                in: !0
            }), p = `<p class="mik">Η πρόταση είχε σκορ ${Math.round(u.q*100)}%, κάτω από το όριό σου. Ο φύλακας έλεγξε την ονομασία.</p>`)
        }
        d.kak ? (y.no(), e === "iasonas" && (y.bang(), document.body.classList.remove("tra"), document.body.offsetWidth, document.body.classList.add("tra"))) : y.ok(), Gt = e === "antonis" && i === "MR" ? 1 : 0, v(`${p}<h2 class="${d.kak?"kak":""}">${o.onoma}</h2><p>${d.t}</p><footer><span class="mik">${t+1} από ${l.vis.length}</span><button class="b1" id="epo">${t<l.vis.length-1?"Επόμενος":"Κλείνουμε"}</button></footer>`, "katokarta"), c("#epo").onclick = () => {
            Gt = 0, t < l.vis.length - 1 ? an(t + 1) : rt(!0)
        }
    }
    let Gt = 0;


    function report(){
        const rows=[], has=id=>l.plan.includes(id);
        const row=(id,t,v,w,b)=>rows.push({id,t,v:R(v,0,1),w,b});
        const names=x.filter((entry,j)=>Tt(j)).length;
        if(has("capture")){
            const n=x.filter((entry,j)=>Tt(j)&&l.evidence[j]).length;
            row("krisi","Ταύτιση και τεκμήριο",(.55*names+.45*n)/5,`${names}/5 σωστά ονόματα. Για ${n} από αυτά επέλεξες ισχυρό γνώρισμα.`,"Ετικέτες")
        }
        if(has("learn")){
            const stats=l.trainLast=learnSnapshot(), fstats=Ft(l.thr);
            const variety=x.map((object,idx)=>{
                const distinct=[];
                for (const {p} of F(idx)) {
                    const az=Math.atan2(p[1],p[0])/A,el=Math.atan2(p[2],Math.hypot(p[0],p[1]))/A;
                    if(!distinct.some(q=>Math.abs(T(q[0]-az))<12 && Math.abs(q[1]-el)<12))distinct.push([az,el]);
                }
                return Math.min(3,distinct.length)
            }).reduce((a,b)=>a+b,0)/15;
            row("dedomena","Δεδομένα και ονομασίες",.25*variety+.25*stats.hits/stats.n+.50*stats.names/stats.n,
            `${stats.hits}/${stats.n} ταυτίσεις και ${stats.names} σωστές ονομασίες πριν από το όριο. ${l.shots.length} λήψεις.`,"Εκπαίδευση");
            const acceptedNames=l.ex.filter(o=>o.q>=l.thr&&correctName(o)).length;
            const scoreAt=lim=>.5*l.ex.filter(o=>o.q>=lim&&correctName(o)).length/fstats.n+.5*(1-Ft(lim).x/fstats.m);
            const best=Math.max(...Array.from({length:101},(_,i)=>scoreAt(i/100)));
            const skill=best>.5?R((scoreAt(l.thr)-.5)/(best-.5),0,1):0;
            row("anthropos","Ανθρώπινος έλεγχος",skill,
            `Όριο ${Math.round(l.thr*100)}% · ${acceptedNames} σωστές αυτόματες ονομασίες, ${fstats.x} άγνωστα ως εκθέματα, ${fstats.r} έλεγχοι.`,"Άλλαξε όριο")
        }
        if(has("vase")){
            row("trisdiastato","Αποτύπωση σε 3D",.65*l.cov+.2*Number(l.ruler)+.15*Number(l.gap!==2),
                `${Math.round(100*l.cov)}% κάλυψη ${l.ruler?"με":"χωρίς"} κλίμακα. ${["Τα κενά έμειναν ορατά.","Οι συμπληρώσεις ξεχωρίζουν.","Κρύφτηκαν τα κενά."][l.gap]}`,"Νέες λήψεις")
        }
        if(has("source"))row("piges","Έλεγχος πηγής",.4*Number(l.src.recordOK)+.25*Number(l.src.proofOK)+.35*Number(l.src.c),
            `${l.src.recordOK?"Σωστή":"Άλλη"} εγγραφή. ${l.src.proofOK?"Σύγκριση τόπου και χρονολόγησης.":"Αδύναμο κριτήριο."} ${l.src.c?"Αφαιρέθηκε η υπόθεση.":"Έμεινε ατεκμηρίωτη φράση."}`,"Πηγές");
        if(has("inquiry")){
            const q=l.inquiry;
            row("inquiry","Κριτική των τεκμηρίων",(q.books+q.vase+q.unknown+q.room)/4,
            `${q.verdict}. Βιβλία ${Math.round(q.books*100)}% · Αγγείο ${Math.round(q.vase*100)}% · Άγνωστο ${Math.round(q.unknown*100)}% · Χώρος ${Math.round(q.room*100)}%.`,"Υποθέσεις")
        }
        if(has("visits")){
            const visitors=l.vis.map(en), failures=l.vis.filter((id,j)=>visitors[j].s<.7).map(id=>L.episkeptes[id].onoma);
            row("episkeptis","Εμπειρία επίσκεψης",visitors.reduce((a,t)=>a+t.s,0)/4,
                `${4-failures.length}/4 εξυπηρετήθηκαν.${failures.length?" Χρειάζονται υποστήριξη οι "+failures.join(", ")+".":""}`,"Σχεδιασμός")
        }
        return rows
    }
    function outcome(rows){
        const at=id=>rows.find(obj=>obj.id===id)?.v??1;
        if(l.demo&&!l.plan.includes("visits"))return "Απολογισμός εργαστηρίου";
        if(l.postponed)return "Η αναβολή των εγκαινίων";
        if(x.some((_,idx)=>!Tt(idx))||at("anthropos")<.2)return "Το μουσείο του Μνήμονα";
        if(at("piges")<1||at("trisdiastato")<.65||l.gap===2||at("inquiry")<.7||at("krisi")<.75)return "Το εντυπωσιακό μουσείο";
        if(l.plan.includes("visits")&&at("episkeptis")>=.98)return "Το μουσείο για όλους";
        return "Το τεκμηριωμένο μουσείο"
    }
    function rt(){
        G=null;Gt=0;J=false;H=null;O();V("telos");ge();s.window=null;I("");c("#kato").innerHTML="";z("");
        ye();s.go("b3",{cut:true});getModel();
        const rows=l.L=report();
        l.firstL??=rows.map(o=>({...o}));
        const n=l.sum=Math.round(100*rows.reduce((acc,r)=>acc+r.v,0)/rows.length);
        if(n!==l.hist.at(-1))l.hist.push(n);
        l.ending=outcome(rows);
        const ends={
            "Απολογισμός εργαστηρίου":l.experiment?"Ποιο μέγεθος άλλαξε διορθώνοντας μόνο τις ετικέτες;":"Σύγκρινε τα τεκμήριά σου με την αρχική σου επιλογή.",
            "Το μουσείο του Μνήμονα":"Ο Μνήμων είχε τον τελευταίο λόγο. Έλεγξε ετικέτες και όριο πριν δημοσιεύσεις.",
            "Το εντυπωσιακό μουσείο":"Η έκθεση τραβά την προσοχή. Ποιος ισχυρισμός χρειάζεται ακόμη πηγή;",
            "Το τεκμηριωμένο μουσείο":"Μπορείς να εξηγήσεις τις επιλογές σου. Ποιο τεκμήριο θα αναζητούσες στη συνέχεια;",
            "Το μουσείο για όλους":"Οι τέσσερις επισκέπτες εξυπηρετήθηκαν. Τι θα άλλαζε με άλλη ομάδα επισκεπτών;",
            "Η αναβολή των εγκαινίων":"Η δοκιμή έγινε με κλειστές πόρτες. Διόρθωσε τις ελλείψεις και ξαναδοκίμασε τον σχεδιασμό."
        };
        v(`<header class="sk"><div><div class="v2label">${l.demo?"ΔΟΚΙΜΗ · ":""}${l.demo?l.plan.map(id=>stageNames[allStages.indexOf(id)]).join(" · "):routes[l.course].tag} · ${l.budget} ΜΟΝΑΔΕΣ</div>
           <h2>${l.ending}</h2><p class="ypo">${ends[l.ending]}</p></div><p class="sum"><strong>${n}</strong>%</p></header>
           <div class="gram">${rows.map((r,j)=>{
               const val=Math.round(100*r.v), old=Math.round(100*l.firstL[j].v);
               return `<div><div><b>${r.t}</b><small>Αρχικά ${old}%</small></div><span class="pt"><i>${val}</i>%</span>
                <span class="mp3"><span style="width:${val}%;background:${val>=85?"#326e5a":"#a04a2e"}"></span></span><p>${esc(r.w)}</p>
                <button class="b3" data-f="${r.id}">${r.b}</button></div>`}).join("")}</div>
           ${l.plan.includes("source")?'<button id="linked" class="demoButton">Οι δύο εγγραφές του αγγείου ↗</button>':""}
           <details class="v2details"><summary>Πώς υπολογίστηκε η επίδοση;</summary><p>Ο μέσος όρος των ενεργών στόχων είναι ένδειξη προόδου. Δεν αποτελεί βαθμό μαθήματος. Τα βήματα που παραλείφθηκαν δεν προσμετρώνται. Ο δείκτης ανθρώπινου ελέγχου συνδυάζει τις σωστές αυτόματες ονομασίες με την απόρριψη άγνωστων αντικειμένων και συγκρίνει την επιλογή σου με το καλύτερο όριο στις ίδιες εικόνες. Η ομάδα συζητά το κόστος των ελέγχων με τον διδάσκοντα.</p>${l.plan.includes("learn")?"<p>"+limitText()+"</p>":""}${l.inquiry?"<p>"+esc(l.inquiry.summary)+"</p>":""}</details>
           <label for="reflection"><b>Ποια απόφαση θα άλλαζες και γιατί;</b></label><textarea rows="2" maxlength="800" id="reflection" class="v2note" placeholder="Σημείωση ομάδας για την αναφορά…">${esc(l.note)}</textarea>
           <footer><button class="v2exit" id="home">Αρχική</button><button class="b2" id="apo">Νέος γύρος</button><button class="b2" id="per">Περιήγηση</button><button class="b1" id="om">Καταχώριση και εξαγωγή</button></footer>`,"megali v2results");
        if(c("#linked"))c("#linked").onclick=()=>vaseRecords(rt);
        c("#reflection").oninput=e=>l.note=e.target.value;
        Z("[data-f]",function(){revise(this.dataset.f)});
        c("#om").onclick=()=>Xn(()=>rt());
        c("#per").onclick=_n;
        c("#home").onclick=()=>c("#pauseBox").showModal();
        c("#apo").onclick=()=>v(`<h2>Νέος γύρος</h2><p>Πριν ξεκινήσεις, βεβαιώσου ότι έχεις καταχωρίσει όσα χρειάζεσαι από αυτή την παρτίδα.</p>
            <footer><button id="backReport" class="v2exit">Πίσω</button><button class="b2" id="againFixed">Ίδια διαδρομή</button>${l.vis?'<button class="b1" id="againRandom">Τυχαίοι επισκέπτες</button>':""}</footer>`,"kentro")&&bindAgain()
    }
    function bindAgain(){
        const reset=random=>startRun({name:l.name,course:l.course,plan:[...l.plan],intro:false,random,teacher:l.teacher,experiment:l.experiment});
        c("#backReport").onclick=()=>rt();c("#againFixed").onclick=()=>reset(false);
        if(c("#againRandom"))c("#againRandom").onclick=()=>reset(true)
    }
    function revise(id){
        G=id;s.extra=null;
        if(id==="krisi"){
            const pending=x.map((e,j)=>j).filter(j=>!Tt(j)||!l.evidence[j]);
            if(!pending.length)pending.push(...x.map((e,j)=>j));
            const step=()=>pending.length?ue(pending.shift(),step):rt();
            return step()
        }
        if(id==="dedomena")return Vt();
        if(id==="anthropos")return fe();
        if(id==="trisdiastato"){document.body.dataset.dev="VR";return Kt()}
        if(id==="piges")return ke();
        if(id==="inquiry")return startInquiry(()=>rt());
        if(id==="episkeptis"){refundServices();return ve()}
    }

    async function _n() {
        V("peripatos"), v(""), await ye(), await s.go("b3", {
            cut: !0
        }), s.yaw = 30, s.pitch = -10, sn()
    }

    function sn() {
        O(), De(s.node), Pe("b", Vn);
        for (const t of lt[s.node] || []) tt([C.b[t.e][0], C.b[t.e][1], C.b[t.e][2] + xt[t.e] * .9], `<b>${S(t.e)}</b>`, "erot idi", () => {
            ht(C.b[t.e], 400), v(`<div class="apan">${ot(ce(t.e,s.node)[0].f.i,"mikri")}<div><h2>${S(t.e)}</h2></div></div><p>${Tt(t.e)?x[t.e].istoria:`Έτσι το γράφει η ετικέτα. Κάποιος στο βιβλίο επισκεπτών σημείωσε: «${x[t.e].lathos}»`}</p><footer><button class="b1" id="kl">Κλείσε</button></footer>`, "katokarta"), c("#kl").onclick = () => v("")
        });
        tt([...N, Mt + w.H * (l.ruler ? 1 : 2.6) + .1], "<b>Αμφορέας</b>", "arx", () => {
            ht([...N, 1.1], 400);
            vaseRecords(()=>v(""))
        }), I(""), le('<div class="kat"><button id="epk" class="b2">Πίσω στους στόχους</button></div>'), c("#epk").onclick = () => rt()
    }
    async function Vn(t) {
        s.mv || (O(), z(""), D(180, .06, "triangle", .04), await s.go(t, {
            ms: 500 + Ot(t, s.node) * 330
        }), $ === "peripatos" && (St = !1, sn()))
    }


    // Records are local to the browser. The per-round key allows teacher imports
    // of incremental revisions without conflating teams with the same nickname.
    const archiveStore = (() => {
        const key = "tomorrow-we-open-v2-archive";
        const schema = "tomorrow-we-open/results-2";
        const courses = {all:"Πλήρης διαδρομή",ai:"ΤΝ στον Πολιτισμό",museum:"Έξυπνα Περιβάλλοντα"};
        const percent = n => Number.isInteger(n) && n >= 0 && n <= 100;
        const clean = (x, max=900) => typeof x === "string" ? x.replace(/[\u0000-\u001f]+/g," ").trim().slice(0,max) : "";
        function readRow(r) {
            if (!r || typeof r.id !== "string" || !/^[\w.:-]{1,120}$/.test(r.id) ||
                typeof r.course!=="string" || !Object.hasOwn(courses,r.course) || ![r.first,r.last,r.best].every(percent) ||
                r.best < Math.max(r.first,r.last) || !Array.isArray(r.goals) || !r.goals.length ||
                r.goals.length > 32 || !Number.isSafeInteger(r.time) || r.time < 1 || r.time > 8640000000000000)
                throw Error("Μη έγκυρα αποτελέσματα");
            const goals = r.goals.map(g=>{
                if(!clean(g.title,130)||!percent(g.start)||!percent(g.end))throw Error("Μη έγκυρος στόχος");
                return {title:clean(g.title,130),start:g.start,end:g.end,detail:clean(g.detail)};
            });
            return {id:r.id,time:r.time,course:r.course,team:clean(r.team,32)||"Ανώνυμη ομάδα",
                plan:clean(r.plan,150),demo:r.demo===true,first:r.first,last:r.last,best:r.best,
                goals,labels:clean(r.labels,1600),ending:clean(r.ending),note:clean(r.note,1600),reason:clean(r.reason),
                inquiry:clean(r.inquiry,2400),training:clean(r.training,1600),limit:percent(r.limit)?r.limit:null,
                remaining:percent(r.remaining)?r.remaining:null};
        }
        let rows=[], ephemeral=false;
        try {
            const db=JSON.parse(localStorage.getItem(key)||"[]");
            rows=db.map(readRow);
        } catch { ephemeral=true; }
        function merge(items) {
            const map=new Map(rows.map(r=>[r.id,r]));
            let inserted=0;
            for (const r of items) {
                if (map.has(r.id) && map.get(r.id).time>=r.time) continue;
                map.set(r.id,r);inserted++;
            }
            rows=[...map.values()];
            try {localStorage.setItem(key,JSON.stringify(rows));ephemeral=false;} catch {ephemeral=true;}
            return inserted;
        }
        function snapshot() {
            if(!l.runId)l.runId=globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
            const first=l.firstL||l.L;
            const metrics=r=>r?`ταυτίσεις ${r.hits}/${r.n}, ονομασίες ${r.names}/${r.n}`:"";
            return readRow({
                id:String(l.runId),time:Date.now(),course:l.course,team:l.name,
                plan:(l.plan||[]).join(" / "),demo:!!l.demo,first:l.hist[0]??l.sum,last:l.sum,
                best:Math.max(l.sum,...l.hist),ending:l.ending,note:l.note,reason:l.thrReason,
                inquiry:l.inquiry?.summary,remaining:l.budget,
                training:l.trainFirst?"Αρχικά "+metrics(l.trainFirst)+" · Τελικά "+metrics(l.trainLast||l.trainFirst)+" · "+limitText():"",
                limit:l.plan.includes("learn")&&Number.isFinite(l.thr)?Math.round(l.thr*100):null,
                labels:(l.plan.some(id=>id==="capture"||id==="learn")?l.firstLabels||[]:[]).map((a,i)=>a?
                    `${i+1}. ${a} (${l.firstEvidenceText?.[i]||"—"}) → ${S(i)} (${l.evidenceText?.[i]||"—"})`:"").filter(Boolean).join(" · "),
                goals:l.L.map(g=>({
                    title:g.t||L.stoxoi.find(a=>a.id===g.id)?.t||g.id,
                    start: Math.round(100*(first.find(a=>a.id===g.id)?.v??g.v)),
                    end:Math.round(100*g.v),detail:g.w
                }))
            });
        }
        function csv(items) {
            const field=value=>{
                if(typeof value==="number")return String(value);
                const str=String(value??"").replace(/"/g,'""');
                return '"'+(/^[\s\u0000-\u001f]*[=+@\-]/.test(str)?"'":"")+str+'"';
            };
            const records=[["Κωδικός παρτίδας","Ομάδα","Ενημέρωση UTC","Μάθημα","Αποστολές","Δοκιμή","Πρώτη %","Τελευταία %","Καλύτερη %","Βελτίωση σε μονάδες","Στόχος","Αρχική %","Τελική %","Αποτέλεσμα","Τέλος","Χρόνος που έμεινε","Εκπαίδευση","Όριο %","Αιτιολόγηση ορίου","Έρευνα","Σχόλιο ομάδας","Ετικέτες και τεκμήρια πριν και μετά"]];
            for(const r of items)for(const g of r.goals) records.push([r.id,r.team,new Date(r.time).toISOString(),
                courses[r.course],r.plan,r.demo?"Ναι":"Όχι",r.first,r.last,r.best,r.best-r.first,g.title,g.start,g.end,
                g.detail,r.ending,r.remaining,r.training,r.limit,r.reason,r.inquiry,r.note,r.labels]);
            return "\uFEFF"+records.map(a=>a.map(field).join(";")).join("\r\n")+"\r\n";
        }
        function download(items,format,teacher){
            const isCSV=format==="csv";
            const content=isCSV?csv(items):JSON.stringify({schema,rows:items},null,2);
            const href=URL.createObjectURL(new Blob([content],{type:isCSV?"text/csv;charset=utf-8":"application/json"}));
            const a=document.createElement("a");
            a.href=href;a.download="Tomorrow-We-Open-"+(teacher?"Class":items[0].id)+"."+format;
            document.body.append(a);a.click();a.remove();
            setTimeout(()=>URL.revokeObjectURL(href),30000);
        }
        async function load(files) {
            let bad=0, all=[];
            for(const file of files)try {
                if(file.size>5*1024*1024)throw Error();
                const data=JSON.parse(await file.text());
                if(data.schema!==schema||!Array.isArray(data.rows)||!data.rows.length)throw Error();
                all.push(...data.rows.map(readRow));
            }catch{bad++;}
            return {bad,count:all.length?merge(all):0};
        }
        return {merge,snapshot,download,load,courses,get rows(){return rows},get ephemeral(){return ephemeral}};
    })();

    function Xn(back=()=>rt(),teacher=false) {
        if(typeof back!=="function")back=()=>rt();
        const store=archiveStore;
        V("karta");I("");O();
        const markup=teacher?`
        <p class="ypo">Συγκέντρωσε τα αρχεία JSON των ομάδων σε αυτόν τον φυλλομετρητή. Η νεότερη αποθήκευση της ίδιας παρτίδας ενημερώνει την προηγούμενη.</p>
        <div class="arcTools">
            <button type="button" class="b1" id="arcPick">Εισαγωγή JSON</button>
            <input id="arcImport" type="file" accept=".json,application/json" multiple hidden>
            <select id="arcFilter" aria-label="Φίλτρο μαθήματος"><option value="">Όλες οι διαδρομές</option>
            ${Object.entries(store.courses).map(([id,t])=>`<option value="${id}">${t}</option>`).join("")}</select>
        </div>`:`
        <p class="ypo">Προαιρετική αποθήκευση στη συσκευή. Για το εργαστήριο κατέβασε το JSON της ομάδας σου και παράδωσέ το στον διδάσκοντα.</p>
        <form id="fo"><label for="on">Ψευδώνυμο ομάδας · Απόφυγε προσωπικά στοιχεία</label>
        <input id="on" maxlength="32" autocomplete="off" placeholder="Ανώνυμη ομάδα">
        <button class="b1" type="submit">Αποθήκευση ${l.sum}%</button></form>`;
        v(`<h2>${teacher?"Αποτελέσματα εργαστηρίου":"Πρόοδος ομάδων"}</h2>
          ${markup}
          <div class="arcTools">${teacher?"":'<button class="b2" id="anti">Αντιγραφή</button>'}
          <button class="b2" id="arcJson">Λήψη JSON</button><button class="b2" id="arcCsv">Λήψη CSV</button>
          <small>${teacher?"Εξαγωγή των εμφανιζόμενων παρτίδων":"Εξαγωγή μόνο της δικής σας προσπάθειας"}</small></div>
          <div role="status" id="arcStatus"></div>
          <p class="arcGuide">Η σειρά δείχνει τη βελτίωση από την πρώτη στην καλύτερη προσπάθεια, σε ποσοστιαίες μονάδες. ${teacher?"Άνοιξε μια ομάδα για ανάλυση ανά στόχο.":""}</p>
          <div id="arcCompare"></div><div id="arcList"></div>
          <footer><span class="mik" id="arcCount"></span><button class="b1" id="pi">${teacher?"Επιστροφή":"Πίσω στους στόχους"}</button></footer>`,"megali arcPanel");
        const status=c("#arcStatus");
        const report=msg=>{status.textContent=msg+(store.ephemeral?" Η αποθήκευση ισχύει μόνο μέχρι να κλείσει η σελίδα. Κράτησε το JSON.":"")};
        const delta=r=>r.best-r.first;
        const routeName=r=>r.demo?r.plan.split(" / ").map(id=>stageNames[allStages.indexOf(id)]||"Άσκηση").join(" · "):store.courses[r.course];
        const view=()=>store.rows.filter(r=>teacher?(!c("#arcFilter").value||r.course===c("#arcFilter").value):r.course===l.course&&r.plan===(l.plan||[]).join(" / ")&&r.demo===!!l.demo)
            .sort((a,b)=>delta(b)-delta(a)||b.last-a.last);
        function detail(r){
            return `<div class="arcDetails">${r.goals.map(g=>`<div><strong>${esc(g.title)}</strong><b>${g.start}% → ${g.end}%</b><span>${esc(g.detail)}</span></div>`).join("")}
            ${[r.ending,r.training,r.limit!==null?"Όριο "+r.limit+"%":"",r.reason,r.inquiry,r.note,r.labels].filter(Boolean).map(s=>`<p>${esc(s)}</p>`).join("")}</div>`;
        }
        function draw() {
            const data=view();
            if(teacher){
                const titles=[...new Set(data.flatMap(r=>r.goals.map(g=>g.title)))];
                const panel=c("#arcCompare");
                if(!data.length)panel.innerHTML="";
                else {
                    panel.innerHTML=`<details><summary>Σύγκριση ανά στόχο · αρχική και τελική επίδοση</summary>
                    <div class="arcMatrix" tabindex="0"><table aria-label="Αρχικές και τελικές επιδόσεις σε ποσοστά">
                    <thead><tr><th scope="col">Ομάδα</th>${titles.map(t=>`<th scope="col">${esc(t)}</th>`).join("")}</tr></thead>
                    <tbody>${data.map(r=>`<tr><th scope="row">${esc(r.team)}<small>${esc(routeName(r))}</small></th>${titles.map(t=>{
                        const g=r.goals.find(a=>a.title===t);
                        return `<td>${g?g.start+"% → "+g.end+"%":"—"}</td>`;
                    }).join("")}</tr>`).join("")}</tbody></table></div></details>`;
                }
            }
            c("#arcList").innerHTML=data.map(r=>{
                const own=!teacher&&r.id===String(l.runId);
                const tag=teacher||own?"summary":"div";
                const row=`<${tag} class="arcRow"><span><strong>${esc(r.team)}</strong><small>${esc(routeName(r))} · ${new Date(r.time).toLocaleDateString("el-GR")}</small></span>
                <span>Πρώτη <b>${r.first}%</b></span><span>Τελευταία <b>${r.last}%</b></span><span>Καλύτερη <b>${r.best}%</b></span>
                <strong>+${delta(r)}</strong></${tag}>`;
                return teacher||own?`<details class="${own?"arcSelf":""}">${row}${detail(r)}</details>`:row;
            }).join("")||'<p class="arcNone">Δεν υπάρχουν ακόμη αποθηκευμένες παρτίδες.</p>';
            c("#arcCount").textContent="Παρτίδες στη λίστα · "+data.length;
            c("#arcJson").disabled=c("#arcCsv").disabled=teacher&&!data.length;
        }
        function current(){
            l.name=c("#on").value.trim();
            return store.snapshot();
        }
        if(teacher){
            c("#arcFilter").onchange=draw;
            c("#arcPick").onclick=()=>c("#arcImport").click();
            c("#arcImport").onchange=async e=>{
                const files=Array.from(e.target.files);e.target.value="";
                if(!files.length)return;
                const {bad,count}=await store.load(files);
                if(!status.isConnected)return;
                c("#arcFilter").value="";
                report(`Νέες ή ενημερωμένες παρτίδες · ${count}.${bad?" Μη έγκυρα ή υπερβολικά μεγάλα αρχεία · "+bad+" (όριο 5 MB).":""}`);
                draw();
            };
        }else{
            c("#on").value=l.name||"";
            c("#fo").onsubmit=e=>{
                e.preventDefault();store.merge([current()]);draw();
                report("Η παρτίδα καταχωρίστηκε στον πίνακα.");
            };
            c("#anti").onclick=async()=>{
                const r=current();
                const out=[L.titlos+" · "+r.team,routeName(r),`Πρώτη ${r.first}% · Τελευταία ${r.last}% · Καλύτερη ${r.best}%`,
                    ...r.goals.map(g=>`${g.title} · ${g.start}% → ${g.end}% · ${g.detail}`),
                    r.ending,r.training,r.limit!==null?"Όριο "+r.limit+"%":"",r.reason,r.inquiry,r.note,r.labels].filter(Boolean).join("\n");
                try{await navigator.clipboard.writeText(out);report("Τα αποτελέσματα αντιγράφηκαν.")}
                catch{
                    report("Επίλεξε και αντέγραψε το κείμενο.");
                    const ta=document.createElement("textarea");
                    ta.readOnly=true;ta.value=out;status.append(ta);ta.focus();ta.select();
                }
            };
        }
        for(const [id,format] of [["#arcCsv","csv"],["#arcJson","json"]])
            c(id).onclick=()=>store.download(teacher?view():[current()],format,teacher);
        c("#pi").onclick=()=>{if(!teacher)l.name=c("#on").value.trim();back()};
        draw();report("");
    }


    // επιλογή εργαστηρίου, διαδρομές και δεδομένα επίδειξης.
    const allStages = ["capture","learn","vase","source","inquiry","visits"];
    const stageNames = ["Καταγραφή","Εκπαίδευση ΤΝ","Φωτογραμμετρία","Πηγές","Έρευνα","Εγκαίνια"];
    const briefs = ["Βρες πέντε αντικείμενα. Για καθένα διάλεξε όνομα και τεκμήριο και τράβηξε τρεις λήψεις.",
        "Δοκίμασε τον Μνήμονα στις εικόνες της άλλης ομάδας. Πότε θα ζητάει βοήθεια;",
        "Φωτογράφισε το ομοίωμα και αποφάσισε πώς θα δείξεις ό,τι λείπει.",
        "Σύγκρινε τρεις εγγραφές του SearchCulture και διόρθωσε τη λεζάντα.",
        "Έλεγξε τι αποδεικνύουν οι πηγές. Ποια ήταν η χρήση της αίθουσας;",
        "Διάλεξε πού θα μπει το Wi-Fi και ποιες παροχές θα είναι έτοιμες το πρωί."];
    const routes = {
        all: {tag:"ΠΛΗΡΗΣ ΔΙΑΔΡΟΜΗ", label:"Όλο το παιχνίδι", text:"Από τη φωτογράφιση της αίθουσας μέχρι τα εγκαίνια.", stages:allStages},
        ai: {tag:"HIA_D510   ·   Ε΄",label:"ΤΝ στον Πολιτισμό",text:"Κρίνε τον Μνήμονα, εκπαίδευσέ τον και ερμήνευσε τα ευρήματα.",stages:["capture","learn","inquiry"]},
        museum:{tag:"HIA_D703   ·   Ζ΄",label:"Έξυπνα Περιβάλλοντα Ι",text:"Φτιάξε το ομοίωμα, έλεγξε τις πηγές και σχεδίασε την επίσκεψη.",stages:["vase","source","inquiry","visits"]}
    };
    const esc = value => String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    const correctName = row => S(row.c) === x[row.e].onoma;
    function spend(key,amount){
        if(l.paid.has(key)) return true;
        if(l.budget<amount){z("Δεν μένουν αρκετές μονάδες χρόνου.",2100);return false}
        l.budget-=amount; l.paid.add(key);
        return true;
    }
    function stageLabel(id) {
        const pos=l.plan.indexOf(id);
        return '<p class="vima">'+ (pos<0?"Επανάληψη":(pos+1)+" / "+l.plan.length)+' <b>'+stageNames[allStages.indexOf(id)]+'</b> <span class="v2badge"> · '+l.budget+' μ.</span></p>';
    }
    function openingVase(){
        if($!=="titlos") return;
        const rect=c("#objectView").getBoundingClientRect();
        if(rect.width<=1) return;
        const gl=s.g, k=s.cv.width/innerWidth;
        const save={eye:s.eye,yaw:s.yaw,pitch:s.pitch,fov:s.fov,fovP:s.fovP};
        Object.assign(s,{eye:[0,-.8,.325],yaw:90,pitch:-6.77,fov:39,fovP:39});
        const m=s.mat(),aspect=s.cv.width/s.cv.height, scale=1/Math.tan(19.5*A)/s.fy;
        for(let i=0;i<16;i+=4){m[i]*=scale*aspect;m[i+1]*=scale}
        s.M=m;
        gl.viewport(Math.round(rect.left*k),Math.round(s.cv.height-rect.bottom*k),Math.round(rect.width*k),Math.round(rect.height*k));
        gl.clear(gl.DEPTH_BUFFER_BIT);
        w.draw([0,0,0],{full:true,rot:3.14+(U?0:Math.sin(performance.now()/4900)*.48)});
        Object.assign(s,save);s.M=s.mat();s.base();gl.viewport(0,0,s.cv.width,s.cv.height);
    }
    function mainScreen(){
        V("titlos");v("");O();I("");z("");ge();
        c("#titlos").hidden=false;
        s.yaw=-60;s.pitch=-4;s.extra=openingVase;s.night=.99;s.fov=78;
        s.go("a12",{cut:true});
    }
    function hideTitle(){
        c("#titlos").hidden=true;s.extra=null;V("karta");s.night=1;
    }
    function credits(){
        hideTitle();
        v(`<p class="v2label">ΠΑΝΕΠΙΣΤΗΜΙΟ ΠΑΤΡΩΝ · 2026–27</p>
        <h2>${L.tmima}</h2><p>${L.stoixeia[1]}</p>
        <p><b>HIA_D510</b> · ${L.mathimata[0]}<br><b>HIA_D703</b> · ${L.mathimata[1]}</p>
        <div class="v2rooms"><figure><img src="${Lt("r/room_a.webp")}" alt="Η αίθουσα στη λήψη της ομάδας Α" loading="lazy"><figcaption>Ομάδα Α</figcaption></figure><figure><img src="${Lt("r/room_b.webp")}" alt="Η αίθουσα στη λήψη της ομάδας Β" loading="lazy"><figcaption>Ομάδα Β, μία εβδομάδα μετά</figcaption></figure></div>
        <p class="v2help">${L.psifiopoiisi} Ο ταξινομητής μαθαίνει τοπικά από χαρακτηριστικά αυτών των φωτογραφιών.</p>
        <p>Η αρχική ιστορία και οι πρώτες εκτιμήσεις του Μνήμονα είναι επινοημένες. Ο αμφορέας είναι εκπαιδευτικό ομοίωμα. Η κάλυψη από τις λήψεις υπολογίζεται με προσομοίωση. Οι εγγραφές του SearchCulture είναι πραγματικές.</p>
        <p class="ypo">Το παιχνίδι λειτουργεί χωρίς σύνδεση. Μόνο το άνοιγμα εξωτερικών πηγών απαιτεί διαδίκτυο. Οι ομάδες αποθηκεύονται σε αυτόν τον φυλλομετρητή.</p>
        <footer><button class="b1" id="backHome">Πίσω στην αρχή</button></footer>`,"kentro");
        c("#backHome").onclick=mainScreen;
    }
    function configure(teacher=false){
        hideTitle();
        let course="all", plan=[...allStages], team="", random=false, intro=!teacher;
        function render(){
            const oldScroll=c("#karta").scrollTop;
            const parts=plan.map(id=>stageNames[allStages.indexOf(id)]);
            const preset=routes[course].stages;
            const partial=plan.join()!==preset.join();
            v(`<p class="v2label">${teacher?"ΕΡΓΑΣΤΗΡΙΟ ΔΙΔΑΣΚΟΝΤΑ":"ΝΕΑ ΠΑΡΤΙΔΑ"} · 3.0</p>
            <h2>${teacher?"Διαμόρφωσε το εργαστήριο":"Διάλεξε διαδρομή"}</h2>
            <div class="v2routes">${Object.entries(routes).map(([id,obj])=>`<button data-route="${id}" aria-pressed="${course===id}"><small>${obj.tag}</small><b>${obj.label}</b><span>${obj.text}</span></button>`).join("")}</div>
            ${teacher?`<div class="v2links"><b>Ενεργά βήματα</b><button id="demoRun" class="demoButton">Πείραμα με τις ετικέτες</button><button class="lnk" id="clearStages">${plan.length?"Αποεπιλογή όλων":"Επιλογή όλων"}</button></div>
            <div class="v2tasks">${allStages.map((id,i)=>`<label><input type="checkbox" data-step="${id}" ${plan.includes(id)?"checked":""}>${stageNames[i]}</label>`).join("")}</div>`:""}
            <div class="v2help"><b>${plan.length?parts.join("  ·  "):"Επίλεξε τουλάχιστον ένα βήμα."}</b>
            ${partial||course!=="all"?"<br>Τα βήματα που παραλείπονται δεν βαθμολογούνται. Όπου χρειάζεται, θα χρησιμοποιηθούν έτοιμα δεδομένα αναφοράς.":""}</div>
            <div class="v2links"><label class="v2inline">Ομάδα <input id="teamName" maxlength="24" type="text" autocomplete="off" placeholder="Ψευδώνυμο (προαιρετικό)" value="${esc(team)}"></label>
            <label class="v2inline"><input type="checkbox" id="introCheck" ${intro?"checked":""}>Εισαγωγική σκηνή</label></div>
            ${plan.includes("visits")?`<label class="v2inline">Επισκέπτες <select id="groupMode"><option value="fixed">Κοινή ομάδα για όλους</option><option value="random" ${random?"selected":""}>Τυχαία ομάδα</option></select></label>`:""}
            <footer><button id="backHome" class="v2exit">Πίσω</button>${teacher?'<button class="b2" id="board">Πίνακας ομάδων</button>':""}<button class="b1" id="launch" ${plan.length?"":"disabled"}>${plan.length?"Έναρξη · "+parts[0]:"Έναρξη"}</button></footer>`,"megali v2config");
            c("#karta").scrollTop=oldScroll;
            Z("[data-route]",function(){course=this.dataset.route;plan=[...routes[course].stages];render()});
            Z("[data-step]",function(){plan=allStages.filter(id=>c('[data-step="'+id+'"]').checked);render()});
            if(teacher){
                c("#clearStages").onclick=()=>{plan=plan.length?[]:[...allStages];render()};
                c("#demoRun").onclick=()=>startRun({course:"ai",plan:["learn"],name:team.trim(),random:false,intro:false,teacher:true,experiment:true});
                c("#board").onclick=()=>Xn(render,true)
            }
            c("#teamName").oninput=e=>team=e.target.value;
            c("#introCheck").onchange=e=>intro=e.target.checked;
            if(c("#groupMode"))c("#groupMode").onchange=e=>random=e.target.value==="random";
            c("#backHome").onclick=mainScreen;
            c("#launch").onclick=()=>startRun({course,plan,name:team.trim(),random,intro,teacher});
        }
        render()
    }
    function seedImages(){
        const stops=["a1","a2","a5","a23","a24","a16","a9","a11","a23","a18","a19","a0","a19","a20","a0"];
        l.shots=[7,9,5,14,18,21,25,24,32,42,37,44,52,55,48].map((i,j)=>({i,n:stops[j],p:M.foto[i].p,e:M.foto[i].e}));
        l.lab=x.map(o=>o.sosti);l.evidence=x.map(()=>true);
        l.evidenceText=x.map(o=>o.stoixeia);l.firstLabels??=x.map(o=>o.onoma);l.firstEvidenceText??=[...l.evidenceText]
    }
    function getModel(){
        if(!l.model){l.model=He(l.shots);je()}
        if(l.thr===null)l.thr=.8;
    }
    function startRun(config){
        for(const row of l.fr) if(row.tx) s.g.deleteTexture(row.tx);
        l=Object.assign(qe(),config,{runId:globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2),budget:100,paid:new Set(),evidence:[],evidenceText:[],demo:config.plan.join()!==routes[config.course].stages.join(),note:"",postponed:false});
        G=null;J=false;H=null;K=null;St=false;O();I("");v("");z("");ge();s.extra=null;s.window=null;s.ro=[0,0,0];s.spots=[];s.fov=78;s.roll=0;Gt=0;
        w.q.fill(0);w.setQ(w.q);
        if(!l.plan.includes("capture"))seedImages();
        if(l.experiment){
            l.lab=x.map(()=>0);l.firstLabels=x.map((_,i)=>S(i));
            l.evidence=x.map(()=>false);l.evidenceText=x.map(()=>"Σκόπιμο λάθος της άσκησης");
            l.firstEvidenceText=[...l.evidenceText]
        }
        if(!l.plan.includes("source"))l.src={r:0,cut:2,ok:true,c:true};
        if(!l.plan.includes("vase")){l.ruler=true;l.gap=1}
        if(l.intro)Tn();else beginPlan()
    }
    async function beginPlan(){
        if(!s.node){await s.go("a12",{cut:true});s.yaw=-60;s.pitch=-4}
        if(l.experiment) {
            V("karta");v(`<p class="v2label">HIA_D510 · ΣΥΝΤΟΜΗ ΔΟΚΙΜΗ</p>
            <h2>Πείραμα με τις ετικέτες</h2>
            <p>Κρατάμε σταθερές τις 15 φωτογραφίες της ομάδας Α και τις 60 φωτογραφίες ελέγχου της ομάδας Β. Αρχικά και τα πέντε ονόματα είναι λάθος.</p>
            <p class="v2help">Αν αλλάξουν μόνο οι ονομασίες, θα αλλάξει και ο αριθμός των σωστών ταυτίσεων;</p>
            <p>Κάνε την πρώτη εκπαίδευση. Στη συνέχεια πάτησε «Διόρθωσε τις ετικέτες» και σύγκρινε τις μετρήσεις.</p>
            <footer><button id="cancelStart" class="v2exit">Πίσω</button><button id="kl" class="b1">Πρώτη εκπαίδευση</button></footer>`,"kentro");
            l.kin=1;l.stage="learn";
            c("#cancelStart").onclick=()=>configure(true);
            c("#kl").onclick=()=>{V("mathisi");En()};
            return;
        }
        V("karta");v(`<p class="v2label">2326 &nbsp; / &nbsp; ${routes[l.course].tag}</p>
         <h2>Έχεις ως το πρωί</h2><p>Ο Μνήμων έχει μελετήσει μόνο ιερά. Τι θα δείξεις στους επισκέπτες και τι θα κρατήσεις για έλεγχο;</p>
         <ol class="apost">${l.plan.map(id=>`<li><b>${stageNames[allStages.indexOf(id)]}</b>${briefs[allStages.indexOf(id)]}</li>`).join("")}</ol>
         <p class="v2help">${l.plan.some(id=>id==="capture"||id==="visits")?"Έχεις 100 μονάδες χρόνου για προαιρετικές ενέργειες και παροχές. ":""}${l.plan.includes("capture")?" Κάθε ένδειξη ειδικού κοστίζει 10 μονάδες και κάθε επιπλέον φωτογραφία 3.":""} Μπορείς να σκεφτείς όσο θέλεις.</p>
         <footer><button id="cancelStart" class="v2exit">Πίσω</button><button class="b1" id="kl">Πάμε</button></footer>`,"kentro");
        l.kin=1;
        c("#cancelStart").onclick=()=>configure(l.teacher);
        c("#kl").onclick=()=>nextStage(null)
    }
    function nextStage(after){
        if(G&&after==="capture"){
            if(l.plan.includes("learn"))return Vt();
            l.model=null;getModel();return rt();
        }
        const idx=after===null?0:l.plan.indexOf(after)+1;
        const id=l.plan[idx];l.stage=id;
        J=false;H=null;O();I("");v("");z("");s.extra=null;s.window=null;
        if(!id)return rt();
        if(id==="capture")return Bt();
        if(id==="learn")return Vt();
        if(id==="vase")return Qe();
        if(id==="source")return ke();
        if(id==="inquiry"){getModel();return startInquiry(()=>nextStage("inquiry"))}
        if(id==="visits"){getModel();return ve()}
    }

    s.onframe = t => {
        Nt += t;
        let e = 0;
        for (const n in At) e += At[n];
        if (bt && performance.now() - oe > 230 && (e += bt), e && (Nt = 0, $ === "vr" ? f.lock || (f.to = null, f.az -= e * 62 * t) : s.yaw += e * 72 * t), H) {
            H.t += t * 1e3;
            const n = Math.min(1, H.t / H.ms);
            H.f(n * n * (3 - 2 * n)), n >= 1 && (H = null)
        }
        /titlos|telos/.test($) && !U && !j && s.node && (s.yaw += t * 1.6), s.ghost += (Gt * (U ? .3 : .9) - s.ghost) * Math.min(1, t * 4), $ !== "mera" && (s.ghost = 0), s.ghost < .02 && (s.roll = 0)
    }, s.after = t => {
        if (gn(), qn(), Fn(t), yt(t), Et) {
            const e = Et;
            Et = null, e(B)
        }
    }, document.title=L.titlos+" · 3.0", c("#logo").src = Lt("upatras.png"), c("#pL").innerHTML = it("L"), c("#pF").innerHTML = it("F"), c("#pR").innerHTML = it("R"), c("#pB").innerHTML = it("B"), c("#voith").onclick = () => Mn(), c("#paralipsi").onclick = () => wt && wt(), c("#menou").onclick = t => {
        t.stopPropagation(), c("#menou").setAttribute("aria-expanded", document.body.classList.toggle("menou"))
    }, addEventListener("pointerdown", t => {
        t.target.closest("#gonia,#menou") || (document.body.classList.remove("menou"), c("#menou").setAttribute("aria-expanded", !1))
    }, !0), c("#gonia").addEventListener("click", t => {
        t.target.id !== "ixos" && document.body.classList.remove("menou")
    }), c("#ixos").onclick = function() {
        ft = !ft, ft || te(!1), this.setAttribute("aria-pressed", ft), this.textContent = ft ? "Ήχος ναι" : "Ήχος όχι"
    }, pt && window.DeviceOrientationEvent && isSecureContext && (c("#gyro").hidden = !1, c("#gyro").onclick = mn);
    const we = [
            ["ελαφριά", "Πιο θολή αίθουσα, για παλιό υπολογιστή ή κινητό που κολλάει."],
            ["κανονική", "Η συνηθισμένη εικόνα."],
            ["υψηλή", "Ό,τι πιο καθαρό δίνει η σάρωση. Κατεβάζει περισσότερα και θέλει καλύτερη κάρτα γραφικών."]
        ],
        ln = !window.EIKONES && s.g.getParameter(s.g.MAX_TEXTURE_SIZE) >= 2560 ? 2 : 1;
    let ct = 1;
    try {
        const t = localStorage.getItem("tomorrow-we-open-v2-eikona");
        t !== null && (ct = R(+t | 0, 0, ln))
    } catch {}
    const rn = () => c("#poio").textContent = "Εικόνα " + we[ct][0];
    rn(), s.Q = ct, ct || (s.maxr = 1), c("#poio").onclick = async () => {
        const t = ct = ct >= ln ? 0 : ct + 1;
        try {
            localStorage.setItem("tomorrow-we-open-v2-eikona", t)
        } catch {}
        rn(), z(`<em>Εικόνα ${we[t][0]}.</em>${we[t][1]}`, 4500);
        const e = await s.poiotita(t);
        t === 2 && ct === 2 && !e && s.node && s.N.get(s.node).q !== 2 && !s.mv && z("Η υψηλή εικόνα δεν φόρτωσε. Έμεινε η κανονική.", 4e3)
    }, c("#xekina").onclick = () => {
        configure(false)
    }, V("titlos"), s.night = .85, s.fov = 78, s.go("a12", {
        cut: !0
    }).then(() => {
        s.yaw=-60; s.pitch=-4; s.night=1; s.extra=openingVase;
        c("#xekina").disabled=false;c("#xekina").textContent="Νέα παρτίδα";
        c("#teacher").disabled=false;c("#teacher").onclick=()=>configure(true);
        c("#about").onclick=credits;
        const dialog=c("#pauseBox");
        c("#leave").onclick=()=>location.reload();
        c("#stay").onclick=()=>dialog.close();
        c("#exitGame").onclick=()=>dialog.showModal();
        addEventListener("keydown",ev=>{
            if(ev.key==="Escape" && $!=="titlos" && $!=="intro" && !dialog.open && !ev.defaultPrevented) {
                ev.preventDefault();dialog.showModal();
            }
        });
        document.addEventListener("click",ev=>{
            if(ev.target.closest("[data-gohome]"))dialog.showModal();
        });
    }).catch(() => {
        c("#xekina").textContent = "Δεν φόρτωσαν οι εικόνες"
    }), window.__G = {
        version:"3.0",
        get G() {
            return l
        },
        V: s,
        A: w,
        S: M,
        orb: f,
        predict: jt,
        train: He,
        athr: Ft,
        thrVal: ee,
        OP: C,
        see: lt,
        shotsOf: F,
        get VR() {
            return h
        },
        go: {
            fly: Xe,
            katagrafi: Bt,
            didaskalia: Vt,
            studio: Kt,
            pigi: ke,
            diktyo: ve,
            proetoimasia: $e,
            anoixi: on,
            telos: rt,
            orio: fe,
            apothiki: Qe,
            shoot: Ke,
            lipsi: Ze
        },
        labs: () => Q,
        lock: () => K,
        mode: () => $
    }
})();