import assert from "node:assert/strict";
import { test } from "node:test";
import { drawBaseEffects, drawLashEffects } from "../src/lib/face-effects";
import { normalizeLook } from "../src/lib/look-settings";

const effects = ["foundation","concealer","contour","highlighter","eyeliner","lashes"] as const;
const mesh = Array.from({length:478},(_,j)=>({x:.5+Math.sin(j)*.2,y:.5+Math.cos(j)*.3,z:0}));
const base = normalizeLook({
  lipColor:"#ac6371",blushColor:"#d99498",eyeColor:"#9f7d72",
  lipEnabled:false,blushEnabled:false,eyeEnabled:false,intensity:.65,
});

test("each effect composites independently, disabled and zero intensity draw nothing; canvas is reused", () => {
  const calls: { name:string; args:unknown[] }[]=[];
  const ctx = new Proxy({} as CanvasRenderingContext2D,{
    get: (_target,name) => (...args:unknown[]) => { calls.push({name:String(name),args}); if (name === "createLinearGradient") return { addColorStop() {} }; },
    set: (target,name,value) => Reflect.set(target,name,value),
  });
  let allocated = 0;
  const previous = globalThis.document;
  Object.defineProperty(globalThis,"document",{configurable:true,value:{
    createElement: () => { allocated++;return {width:0,height:0,getContext:()=>ctx}; },
  }});
  try {
    for(const effect of effects) {
      calls.length=0;
      const on={...base,[`${effect}Enabled`]:true};
      drawBaseEffects(ctx,640,480,mesh,on);
      drawLashEffects(ctx,640,480,mesh,on);
      assert.ok(calls.some(c=>c.name==="drawImage"),`${effect} must composite`);
      if(effect==="foundation" || effect==="concealer") {
        assert.ok(calls.some(c=>c.name==="clip" && c.args[0]==="evenodd"),"skin excludes eye/mouth rings");
      }
      for(const call of calls) for(const arg of call.args) {
        if(typeof arg==="number") assert.ok(Number.isFinite(arg),`${effect} geometry is finite`);
      }
      calls.length=0;
      drawBaseEffects(ctx,640,480,mesh,{...on,[`${effect}Intensity`]:0});
      drawLashEffects(ctx,640,480,mesh,{...on,[`${effect}Intensity`]:0});
      assert.equal(calls.length,0,`${effect} zero intensity must not paint`);
      // Legacy global 0 must not suppress explicit nonzero per-effect strengths.
      drawBaseEffects(ctx,640,480,mesh,{...on,intensity:0});
      drawLashEffects(ctx,640,480,mesh,{...on,intensity:0});
      assert.ok(calls.some(c=>c.name==="drawImage"),`${effect} ignores legacy global intensity`);
      calls.length=0;
      // Isolation: another effect at 0 does not affect this one.
      const other=effects.find(e=>e!==effect)!;
      drawBaseEffects(ctx,640,480,mesh,{...on,[`${other}Intensity`]:0});
      drawLashEffects(ctx,640,480,mesh,{...on,[`${other}Intensity`]:0});
      assert.ok(calls.some(c=>c.name==="drawImage"),`${effect} unaffected by ${other} at 0`);
      calls.length=0;
      drawBaseEffects(ctx,640,480,mesh,base);
      drawLashEffects(ctx,640,480,mesh,base);
      assert.equal(calls.length,0,`${effect} disabled must not paint`);
    }
    assert.equal(allocated,1,"all frames and effects share one backing canvas");
  } finally {
    if(previous) Object.defineProperty(globalThis,"document",{configurable:true,value:previous});
    else Reflect.deleteProperty(globalThis,"document");
  }
});
