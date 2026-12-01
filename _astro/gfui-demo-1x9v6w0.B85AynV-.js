import { r as render, c as createComponent } from './web.DSByG9TV.js';
import { S as Segment } from './Segment.B-JUyl5C.js';
import './tokenComponents.DSUWxVV2.js';
import './BaseComponent.CfIGYQiw.js';
import './store.D5_yYWQG.js';
import './mergeNavigationActions.C3r_vRJZ.js';

const _1x9v6w0 = (root) => render(() => createComponent(Segment, {
  get children() {
    return [createComponent(Segment.Button, {
      selected: true,
      value: "red",
      children: "red"
    }), createComponent(Segment.Button, {
      value: "green",
      children: "green"
    }), createComponent(Segment.Button, {
      value: "blue",
      children: "blue"
    })];
  }
}), root);

export { _1x9v6w0 as default };
