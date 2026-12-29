/* Effects (fx) and scene types that only the films of this project have. An update of Photoplay never touches this file. film.js passes its helpers in `h`:
   el, pic = make an element, a picture; cl, mix, io, out, seg = numbers over time; over(canvas) = a sharp canvas over the window; act, put = the button of a scene; jump(second), goTo(scene);
   thud, snap, tone, noise = sounds; pick(o) = o.m on upright windows, else o.d; ui = words of the player; data = `data` in the film file; env() = the window now: { vw, vh, tall, RM, going }.
   Example: const FX = { shake: { draw(o, t) { this.c.style.translate = h.env().RM ? '' : `${Math.sin(t * 40) * 4}px`; } } };   then fx: 'shake' in a scene. Look at src/engine/extras.js for bigger ones. */
export default h => {
  const FX = {};
  const TYPES = {};
  return { FX, TYPES };
};
