import { r as render, c as createComponent } from './web.DSByG9TV.js';
import { T as Top, B as Bottom, L as Layout } from './Layout.DJjz4Dw1.js';
import { C as Content } from './Content.B-VDL9OR.js';
import './LayoutBase.kJGgEXvp.js';
import './BaseComponent.CfIGYQiw.js';
import './store.D5_yYWQG.js';

const xvb3ya = (root) => render(() => createComponent(Layout, {
  get children() {
    return [createComponent(Top, {
      children: "Top Menu"
    }), createComponent(Content, {
      style: {
        display: "flex",
        flexDirection: "column"
      },
      children: "Main Content"
    }), createComponent(Bottom, {
      children: "Bottom Section"
    })];
  }
}), root);

export { xvb3ya as default };
