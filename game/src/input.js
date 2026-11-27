// Turkey Escape — keyboard and mouse input, both able to play alone.
// Keyboard: Up / Space / W jumps, Down / S slides, P pauses, M mutes,
// Enter starts or restarts. Mouse: click anywhere (or the JUMP button) to
// jump, hold the SLIDE button (or the right mouse button) to slide, and
// click the on-screen START / PLAY AGAIN buttons. The game polls this
// object once per frame; it never reads events directly in the loop.

export function makeInput(canvas) {
  const input = {
    jumpPressed: false, // edge: true for exactly one frame after a jump key/click
    slideHeld: false,
    pausePressed: false,
    mutePressed: false,
    startPressed: false,
    pointerX: 0,
    pointerY: 0,
    // On-screen buttons, filled in by the renderer each frame (screen rects).
    buttons: { start: null, again: null, jump: null, slide: null, mute: null },
  };

  function inside(rect, x, y) {
    return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  function pressStart() {
    input.startPressed = true;
  }

  function pressJump() {
    input.jumpPressed = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'ArrowUp' || event.code === 'Space' || event.code === 'KeyW') {
      pressJump();
      event.preventDefault();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      input.slideHeld = true;
      event.preventDefault();
    } else if (event.code === 'KeyP') {
      input.pausePressed = true;
    } else if (event.code === 'KeyM') {
      input.mutePressed = true;
    } else if (event.code === 'Enter') {
      pressStart();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') input.slideHeld = false;
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event);
    input.pointerX = p.x;
    input.pointerY = p.y;
    if (inside(input.buttons.start, p.x, p.y) || inside(input.buttons.again, p.x, p.y)) {
      pressStart();
      return;
    }
    if (inside(input.buttons.mute, p.x, p.y)) {
      input.mutePressed = true;
      return;
    }
    if (inside(input.buttons.slide, p.x, p.y)) {
      input.slideHeld = true;
      return;
    }
    // Any other click is a jump (the big JUMP button included).
    pressJump();
  });

  canvas.addEventListener('pointerup', (event) => {
    const p = canvasPoint(event);
    if (!inside(input.buttons.slide, p.x, p.y)) input.slideHeld = false;
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(event);
    input.pointerX = p.x;
    input.pointerY = p.y;
  });

  // The main loop calls this after each frame so edge presses fire once.
  input.endFrame = () => {
    input.jumpPressed = false;
    input.pausePressed = false;
    input.mutePressed = false;
    input.startPressed = false;
  };

  return input;
}
