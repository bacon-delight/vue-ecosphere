# Skeleton (Data)

Loading placeholders mirroring the real layout (§6.19).

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `skel`, `skel--circle`, `skelrow`, `skelrow__av`, `skelrow__b`, `skelrow__d`

## Examples
### Rows

```html
<div class="skelrow" aria-hidden="true"><span class="skel skel--circle skelrow__av"></span><span class="skelrow__b"><span class="skel " style="width:38%;height:9px"></span><span class="skel " style="width:62%;height:9px"></span></span><span class="skel skelrow__d"></span></div><div class="skelrow" aria-hidden="true"><span class="skel skel--circle skelrow__av"></span><span class="skelrow__b"><span class="skel " style="width:38%;height:9px"></span><span class="skel " style="width:62%;height:9px"></span></span><span class="skel skelrow__d"></span></div><div class="skelrow" aria-hidden="true"><span class="skel skel--circle skelrow__av"></span><span class="skelrow__b"><span class="skel " style="width:38%;height:9px"></span><span class="skel " style="width:62%;height:9px"></span></span><span class="skel skelrow__d"></span></div>
```

### Bars

```html
<div style="display:flex;flex-direction:column;gap:10px"><span class="skel " style="width:120px;height:11px"></span><span class="skel " style="width:72px;height:32px"></span><span class="skel " style="width:100%;height:9px"></span><span class="skel " style="width:60%;height:9px"></span></div>
```
