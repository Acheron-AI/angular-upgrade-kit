---
name: material-mdc
description: >
  Angular Material MDC migration knowledge. Use when upgrading to Angular 15,
  fixing .mat-* CSS classes, rewriting Sass theming from @import to @use,
  or resolving MatDialog/MatTable/MatPaginator breaking changes.
  Triggers: "MDC", "mat-mdc", "material migration", "sass theming",
  ".mat-form-field", "mat.define-palette", "material 15".
user-invocable: false
---

# Material MDC Migration Guide

## Sass Theming Rewrite (v15)

When upgrading to Angular 15, all Material Sass theming must be rewritten from `@import` to `@use` syntax.

### Detection
Scan for all `*.scss` files containing:
- `@import '@angular/material/theming'`
- `@import '~@angular/material/theming'`
- `@import '@angular/material'`
- `mat-core()`, `mat-palette()`, `mat-light-theme()`, `angular-material-theme()`

### New @use Syntax Template
```scss
@use '@angular/material' as mat;

// Detect existing palette colors from the current theme definition.
// If palette cannot be detected, use Material defaults and add a TODO comment.
$app-theme: mat.define-light-theme((
  color: (
    primary: mat.define-palette(mat.$indigo-palette),
    accent: mat.define-palette(mat.$pink-palette),
    warn: mat.define-palette(mat.$red-palette),
  ),
  typography: mat.define-typography-config(),
  density: 0,
));

@include mat.all-component-themes($app-theme);

html, body { height: 100%; }
body { margin: 0; font-family: Roboto, "Helvetica Neue", sans-serif; }
```

### Available Palette Names
`mat.$red-palette`, `mat.$pink-palette`, `mat.$purple-palette`, `mat.$deep-purple-palette`,
`mat.$indigo-palette`, `mat.$blue-palette`, `mat.$light-blue-palette`, `mat.$cyan-palette`,
`mat.$teal-palette`, `mat.$green-palette`, `mat.$light-green-palette`, `mat.$lime-palette`,
`mat.$yellow-palette`, `mat.$amber-palette`, `mat.$orange-palette`, `mat.$deep-orange-palette`,
`mat.$brown-palette`, `mat.$grey-palette`, `mat.$blue-grey-palette`

IMPORTANT: Keep all custom styles from the original theme files below the `@include` line.

## CSS Class Mapping (old → new)
RULE: Only change CLASS selectors (.mat-X). Element selectors (mat-X) stay unchanged.

| Old | New |
|-----|-----|
| .mat-form-field | .mat-mdc-form-field |
| .mat-input-element | .mat-mdc-input-element |
| .mat-select | .mat-mdc-select |
| .mat-option | .mat-mdc-option |
| .mat-table | .mat-mdc-table |
| .mat-row | .mat-mdc-row |
| .mat-header-row | .mat-mdc-header-row |
| .mat-cell | .mat-mdc-cell |
| .mat-header-cell | .mat-mdc-header-cell |
| .mat-card | .mat-mdc-card |
| .mat-dialog-container | .mat-mdc-dialog-container |
| .mat-chip | .mat-mdc-chip |
| .mat-paginator | .mat-mdc-paginator |
| .mat-menu-panel | .mat-mdc-menu-panel |
| .mat-button | .mat-mdc-button |
| .mat-icon-button | .mat-mdc-icon-button |
| .mat-slide-toggle | .mat-mdc-slide-toggle |
| .mat-tab-label | .mat-mdc-tab |
| .mat-snack-bar-container | .mat-mdc-snack-bar-container |
| .mat-tooltip | .mat-mdc-tooltip |
| .mat-checkbox | .mat-mdc-checkbox |
| .mat-radio-button | .mat-mdc-radio-button |
| .mat-progress-bar | .mat-mdc-progress-bar |
| .mat-progress-spinner | .mat-mdc-progress-spinner |

## flex-layout Replacement
`@angular/flex-layout` is deprecated and removed in v15. Replace with CSS flexbox:

| Old | New |
|-----|-----|
| fxLayout="row" | style="display:flex;flex-direction:row" |
| fxLayout="column" | style="display:flex;flex-direction:column" |
| fxFlex | style="flex:1" |
| fxFlex="100" | style="flex:0 0 100%" |
| fxFlex="50" | style="flex:0 0 50%" |
| fxLayoutGap="8px" | style="gap:8px" |
| fxLayoutAlign="center center" | style="display:flex;justify-content:center;align-items:center" |
| fxLayoutAlign="start center" | style="display:flex;justify-content:flex-start;align-items:center" |
| fxLayoutAlign="space-between center" | style="display:flex;justify-content:space-between;align-items:center" |
