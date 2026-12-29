import CoordUtil from "../util/coordUtil.js";
import BaseComponent from "./BaseComponent.ts";
import Text from "./Text.ts";

export interface ButtonOptions {
  w?: number;
  h?: number;
  fillColor?: string;
  hoverColor?: string;
  pressColor?: string;
  disabledColor?: string;
  textColor?: string;
  hoverTextColor?: string;
  borderColor?: string;
  borderWidth?: number;
  radius?: number;
  fontSize?: number;
  weight?: string;
  font?: string;
  fireOn?: 'down' | 'up';
  sprite?: string;
  pressScale?: number;
}

export default class Button extends BaseComponent {

  label: any;
  onClick: any;
  opts: Required<ButtonOptions>;
  labelComponent: Text | null;
  hovered: boolean;
  pressing: boolean;
  enabled: boolean;

  constructor(label: string | (() => string), onClick: () => void, options: ButtonOptions = {}) {
    super();
    this.label = label;
    this.onClick = onClick || (() => {});
    this.opts = {
      w: options.w ?? 220,
      h: options.h ?? 50,
      fillColor: options.fillColor ?? '#2a2a4a',
      hoverColor: options.hoverColor ?? '#3a3a6a',
      pressColor: options.pressColor ?? options.hoverColor ?? '#4a4a8a',
      disabledColor: options.disabledColor ?? '#3a3a3a',
      textColor: options.textColor ?? '#e0e0ff',
      hoverTextColor: options.hoverTextColor ?? options.textColor ?? '#ffffff',
      borderColor: options.borderColor ?? 'transparent',
      borderWidth: options.borderWidth ?? 0,
      radius: options.radius ?? 8,
      fontSize: options.fontSize ?? 20,
      weight: options.weight ?? '600',
      font: options.font ?? 'Arial',
      fireOn: options.fireOn ?? 'up',
      sprite: options.sprite ?? null,
      pressScale: options.pressScale ?? 0.97,
    };
    this.hovered = false;
    this.pressing = false;
    this.enabled = true;

    this.withSize({ w: this.opts.w, h: this.opts.h });
    if (this.opts.sprite) {
      this.withSprite(this.opts.sprite);
    }

    if (label != null) {
      this.labelComponent = this.addChild(
        new Text(() => (typeof this.label == 'function' ? this.label() : this.label), {
          color: this.opts.textColor,
          weight: this.opts.weight,
          font: this.opts.font,
          maxSize: this.opts.fontSize,
        }).withPosition({ x: 0, y: 0 }).withSize({ w: this.opts.w * 0.85, h: this.opts.h * 0.6 })
      );
    } else {
      this.labelComponent = null;
    }

    this.subscribeTo('pointermove', (e: any) => this._trackHover(e));
    this.subscribeTo('pointerdown', (e: any) => this._onDown(e));
    this.subscribeTo('pointerup', (e: any) => this._onUp(e));
  }

  _pointInside(e: any) {
    return CoordUtil.pointInRect(
      { x: e.translatedX, y: e.translatedY },
      { ...this.transformSnapshot, shape: 'rect' }
    );
  }

  _trackHover(e: any) {
    this.hovered = this.enabled && this._pointInside(e);
  }

  _onDown(e: any) {
    console.log('DOWN')
    if (!this.enabled) return;
    if (!this._pointInside(e)) return;
    this.pressing = true;
    if (this.opts.fireOn == 'down') {
      this.onClick();
    }
  }

  _onUp(e: any) {
    let wasPressingInside = this.pressing && this._pointInside(e);
    this.pressing = false;
    if (this.opts.fireOn == 'up' && wasPressingInside && this.enabled) {
      this.onClick();
    }
  }

  // ----- Public helpers -----

  setLabel(label: string | (() => string)) {
    this.label = label;
    return this;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.hovered = false;
      this.pressing = false;
    }
    return this;
  }

  setOnClick(onClick: () => void) {
    this.onClick = onClick || (() => {});
    return this;
  }

  _activeFillColor() {
    if (!this.enabled) return this.opts.disabledColor;
    if (this.pressing) return this.opts.pressColor;
    if (this.hovered) return this.opts.hoverColor;
    return this.opts.fillColor;
  }

  _roundRectPath(ctx: any, x: number, y: number, w: number, h: number, r: number) {
    let radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + radius, y - h / 2);
    ctx.lineTo(x + w / 2 - radius, y - h / 2);
    ctx.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + radius);
    ctx.lineTo(x + w / 2, y + h / 2 - radius);
    ctx.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - radius, y + h / 2);
    ctx.lineTo(x - w / 2 + radius, y + h / 2);
    ctx.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - radius);
    ctx.lineTo(x - w / 2, y - h / 2 + radius);
    ctx.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + radius, y - h / 2);
    ctx.closePath();
  }

  draw(ctx: any, queued = false) {
    if (!this.display) {
      return;
    }

    let { x, y, w, h } = this.transformSnapshot;

    let scale = this.pressing ? this.opts.pressScale : 1;
    let dw = w * scale, dh = h * scale;

    if (!this.opts.sprite) {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      this._roundRectPath(ctx, x, y, dw, dh, this.opts.radius);
      ctx.fillStyle = this._activeFillColor();
      ctx.fill();
      if (this.opts.borderWidth > 0) {
        ctx.lineWidth = this.opts.borderWidth;
        ctx.strokeStyle = this.enabled ? this.opts.borderColor : this.opts.disabledColor;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (this.labelComponent) {
      this.labelComponent.color = this.enabled
        ? (this.hovered ? this.opts.hoverTextColor : this.opts.textColor)
        : '#777777';
    }

    super.draw(ctx, queued);
  }

}
