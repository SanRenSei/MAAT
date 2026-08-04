
import MathUtil from '../util/mathUtil.js';
import BaseComponent from './BaseComponent.js';

export default class FollowMouse extends BaseComponent {
  declare parent: BaseComponent;
  axis?: string;
  clamper: any;

  constructor(parent:BaseComponent, props:{axis?:string, clamper?:any}={}) {
    super(parent);
    this.axis = props.axis;
    this.clamper = props.clamper;
    this.subscribeTo('pointermove', (e:any) => {
      let diff = MathUtil.diff2v({x:e.translatedX, y:e.translatedY}, this.parent.transformSnapshot);
      if (this.axis=='x') {
        diff.y = 0;
      }
      if (this.axis=='y') {
        diff.x = 0;
      }
      let newPos = MathUtil.add2v(this.parent.position, diff);
      if (this.clamper) {
        newPos = this.clamper(newPos);
      }
      this.parent.withPosition(newPos);
    });
  }

}