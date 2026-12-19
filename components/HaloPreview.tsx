"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function HaloPreview() {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const { sin, cos, PI } = Math;
    let seed = 12;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const dots = Array.from({length: 18000}, (_, i) => ({
      u: rand()*2*PI, v: rand()*2*PI, tube: .177+(rand()-.5)*(i%7?.047:.55), grain: rand()
    }));
    let time = 0, last = 0, frame = 0, visible = false;
    function render() {
      if (!canvas || !g) return;
      const w = canvas.width, h = canvas.height, r = w*.392;
      const tilt = .99+.09*sin(time*.66), roll = -.16+.083*sin(time*.51);
      const ct = cos(tilt), st = sin(tilt), cr = cos(roll), sr = sin(roll);
      g.clearRect(0,0,w,h);
      const count = Math.min(dots.length, Math.max(4800, Math.round(w*11)));
      for (let i=0;i<count;i++) {
        const {u,v,tube,grain} = dots[i];
        const a = u+time*.46, b = v+time*.84+2*u, radius = .83+tube*cos(b);
        const x = radius*cos(a), y = radius*sin(a), z = tube*sin(b);
        const depth = y*st+z*ct, k = 1/(1-depth*.32);
        const plane = (y*ct-z*st)*k-.243*ct*st;
        const near = Math.min(1,Math.max(0,.5+depth*.59));
        g.fillStyle = near<.24 ? "#7da8ef" : grain<.17 ? "#078cc2" : near>.53+(grain-.5)*.48 ? "#052775" : "#195bea";
        g.globalAlpha = .32+.58*near+.09*grain;
        const size = (.7+grain)*(.77+.59*near)*k*Math.sqrt(w/720);
        g.fillRect(w*.5+r*(x*k*cr-plane*sr), h*.5+r*(x*k*sr+plane*cr),size,size);
      }
    }
    function animate(now:number) {
      if (!visible || still) return;
      if (now-last>=30) {
        time += Math.min(65,now-last)*.00056;
        last = now;
        render();
      }
      frame = requestAnimationFrame(animate);
    }
    const resize = new ResizeObserver(() => {
      canvas.width = Math.min(1800, Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
      canvas.height = Math.round(canvas.width*.625);
      render();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && !still) frame = requestAnimationFrame(animate);
    });
    observer.observe(canvas);
    resize.observe(canvas);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect(); };
  }, [still]);
  return <canvas ref={ref} width={960} height={600} role="img" aria-label="HALO in its healthy state, a tilted ring of blue particles" className="block w-full aspect-[16/10]" style={{background:"radial-gradient(ellipse at 53% 42%,white 30%,#f5f9ff 72%,#e7effb)"}} />;
}
