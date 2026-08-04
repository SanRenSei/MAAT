import ImageUtil from "./util/imageUtil.ts";

class SpriteManager {
  timeOffset: number;
  sprites: Record<string, HTMLImageElement | null>;
  spritePaths: Record<string, string>;
  miniSprites: Record<string, any>;
  processedSprites: Record<string, (manager: SpriteManager) => HTMLImageElement>;


  constructor() {
    this.timeOffset = new Date().getTime();
    this.sprites = {};
    this.spritePaths = {};
    this.miniSprites = {};
    this.processedSprites = {};
  }

  hoistPaths(assetPaths:any) {
    this.spritePaths = assetPaths.spritePaths || {};
    this.miniSprites = assetPaths.miniSprites || {};
    this.processedSprites = assetPaths.processedSprites || {};
  }

  unpackAnimatedSprite(baseSpriteName: string, numSprite: number, props: {sheetName:string, offsetX:number, offsetY:number, gapX:number, gapY:number, width:number, height:number, numCol:number}) {
    let {sheetName, offsetX, offsetY, gapX, gapY, width, height, numCol} = props;
    for (let i=1;i<=numSprite;i++) {
      this.miniSprites[baseSpriteName+i] = {
        sheetName, width, height,
        top: offsetY + Math.floor((i-1)/numCol)*(height+gapY),
        left: offsetX + ((i-1)%numCol)*(width+gapX)
      };
    }
  }

  load(spriteName:any) {
    if (!this.sprites[spriteName] && this.spritePaths[spriteName]) {
      let newImage = new Image();
      this.sprites[spriteName] = newImage;
      newImage.src = this.spritePaths[spriteName];
      return;
    }
    if (!this.sprites[spriteName] && this.processedSprites[spriteName]) {
      let newImage = this.processedSprites[spriteName](this);
      this.sprites[spriteName] = newImage;
      return;
    }
  }

  storeSVG(spriteName:string, svgStr:string) {
    let newImage = new Image();
    newImage.src = 'data:image/svg+xml;charset=utf-8,' + svgStr;
    this.sprites[spriteName] = newImage;
  }

  clearSVG(spriteName:string) {
    this.sprites[spriteName] = null;
  }

  isLoaded(spriteName:string) {
    if (!this.sprites[spriteName]) {
      this.load(spriteName);
      return false;
    }
    return this.sprites[spriteName].complete;
  }

  getImage(spriteName:string) {
    if (!this.sprites[spriteName]) {
      this.load(spriteName);
    }
    return this.sprites[spriteName];
  }

  getMinisprite(spriteName:string) {
    let spriteInfo = this.miniSprites[spriteName];
    let toReturn = ImageUtil.subImage(this.getImage(spriteInfo.sheetName), spriteInfo.left, spriteInfo.top, spriteInfo.width, spriteInfo.height);
    toReturn.width = spriteInfo.width;
    toReturn.height = spriteInfo.height;
    return toReturn;
  }

  drawImage(ctx:CanvasRenderingContext2D, image:HTMLImageElement|null, sx:number, sy:number, sw:number, sh:number, dx:number, dy:number, dw:number, dh:number, r:number=0, a:number=1) {
    if (!image) {
      return;
    }
    if (r == 0) {
      ctx.globalAlpha = a;
      ctx.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
      return;
    }

    let centerX = dx + dw / 2;
    let centerY = dy + dh / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(r);
    ctx.globalAlpha = a;
    ctx.drawImage(image, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  drawImageToQuad(ctx: CanvasRenderingContext2D, image: HTMLImageElement | null, 
    sx: number, sy: number, sw: number, sh: number,
    quad: [[number, number], [number, number], [number, number], [number, number]], a: number = 1) {
    if (!image) return;

    const drawTriangle = (srcPts: [number, number][],dstPts: [number, number][]) => {
      const [u0, v0] = srcPts[0], [u1, v1] = srcPts[1], [u2, v2] = srcPts[2];
      const [px0, py0] = dstPts[0], [px1, py1] = dstPts[1], [px2, py2] = dstPts[2];

      const det = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0);
      if (Math.abs(det) < 1e-10) return;

      const a_ = ((px1 - px0) * (v2 - v0) - (px2 - px0) * (v1 - v0)) / det,
        b_ = ((px2 - px0) * (u1 - u0) - (px1 - px0) * (u2 - u0)) / det,
        c_ = ((py1 - py0) * (v2 - v0) - (py2 - py0) * (v1 - v0)) / det,
        d_ = ((py2 - py0) * (u1 - u0) - (py1 - py0) * (u2 - u0)) / det,
        e_ = px0 - a_ * u0 - b_ * v0, f_ = py0 - c_ * u0 - d_ * v0;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(dstPts[0][0], dstPts[0][1]);
      ctx.lineTo(dstPts[1][0], dstPts[1][1]);
      ctx.lineTo(dstPts[2][0], dstPts[2][1]);
      ctx.closePath();
      ctx.clip();
      ctx.transform(a_, c_, b_, d_, e_, f_);
      ctx.drawImage(image, sx, sy, sw, sh, sx, sy, sw, sh);
      ctx.restore();
    };

    const s00: [number, number] = [sx, sy], s10: [number, number] = [sx + sw, sy], 
      s11: [number, number] = [sx + sw, sy + sh], s01: [number, number] = [sx, sy + sh];

    drawTriangle([s00, s10, s01],[quad[0], quad[1], quad[3]]);
    drawTriangle([s10, s11, s01],[quad[1], quad[2], quad[3]]);
  }

  drawSpriteToQuad(ctx: CanvasRenderingContext2D,spriteName: string,
    quad: [[number, number], [number, number], [number, number], [number, number]],alpha: number = 1) {
    if (this.spritePaths[spriteName] || this.processedSprites[spriteName]) {
      let s = this.getImage(spriteName);
      if (!s) return;
      try {
        this.drawImageToQuad(ctx, s, 0, 0, s.width, s.height, quad, alpha);
      } catch (e) {
        console.log('Unable to draw image ' + spriteName);
      }
      return;
    }
    if (this.miniSprites[spriteName]?.sheetName) {
      let s = this.miniSprites[spriteName];
      this.drawImageToQuad(ctx, this.getImage(s.sheetName),s.left, s.top, s.width, s.height,quad, alpha);
    }
  }

  drawSprite(ctx:CanvasRenderingContext2D, spriteName:string, left:number, top:number, width:number, height:number, rotation:number, alpha:number=1) {
    if (this.spritePaths[spriteName] || this.processedSprites[spriteName]) {
      let s = this.getImage(spriteName);
      if (!s) {
        return;
      }
      try {
        this.drawImage(ctx, s, 0, 0, s.width, s.height, left, top, width, height, rotation, alpha);
      } catch (e) {
        console.log('Unable to draw image ' + spriteName)
      }
      return;
    }
    if (this.miniSprites[spriteName]?.sheetName) {
      let s = this.miniSprites[spriteName];
      this.drawImage(ctx, this.getImage(this.miniSprites[spriteName].sheetName), s.left, s.top, s.width, s.height, left, top, width, height, rotation, alpha);
    }
  }

}

let spriteManager = new SpriteManager();
export default spriteManager;