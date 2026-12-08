# Journey geometry extracted from the reference files
Extracted mechanically from `docs/design-reference/*.html` so the landings do
not have to be re-derived by hand. Every value below is copied verbatim.
Use these exactly; do not round, re-space or 'tidy' the path data.

> **Note on WORKSHOPS:** the reference has no journey canvas and no
> `pathLength="1"` route paths — the Workshops landing is a card grid, not a
> flowing journey. Do not invent a journey for it. Build the grid per the
> reference, and apply Part 4 §4 (no blank tiles: a workshop with no artwork
> gets a designed typographic tile, not an empty lilac square).

---

## DECODE

### Laptop (`decode-laptop.html`)

**Canvas wrappers** (`position: relative; width x height`):
- 600 x 226
- 1160 x 480

**Route paths** (`pathLength="1"`), 4 unique:

```
d="M0 140 H82"
d="M218 140 C292 140, 295 180, 369 180"
d="M505 180 C579 180, 581 140, 655 140"
d="M791 140 C865 140, 868 180, 942 180"
```

**Absolutely-positioned elements** (class, left, top, width, height):

```
pq1                L=82.0     T=72.0     W=136     H=136
fq2                L=18       T=230      W=264     H=-
pq14               L=369.0    T=112.0    W=136     H=136
fq15               L=305      T=270      W=264     H=-
pq26               L=655.0    T=72.0     W=136     H=136
fq27               L=591      T=230      W=264     H=-
pq38               L=942.0    T=112.0    W=136     H=136
fq39               L=878      T=270      W=264     H=-
```

**Animation classes** (31):

```
.dq4    { stroke-dasharray:1;animation:dq4 14s ease-in-out infinite }
.dq16   { stroke-dasharray:1;animation:dq16 14s ease-in-out infinite }
.dq28   { stroke-dasharray:1;animation:dq28 14s ease-in-out infinite }
.dr5    { stroke-dasharray:1;animation:dr5 14s ease-in-out infinite }
.dr12   { stroke-dasharray:1;animation:dr12 14s ease-in-out infinite }
.dr20   { stroke-dasharray:1;animation:dr20 14s ease-in-out infinite }
.fd2    { animation:fd2 14s ease-out infinite }
.fd6    { animation:fd6 14s ease-out infinite }
.fd9    { animation:fd9 14s ease-out infinite }
.fd17   { animation:fd17 14s ease-out infinite }
.fd24   { animation:fd24 14s ease-out infinite }
.fd27   { animation:fd27 14s ease-out infinite }
.fd32   { animation:fd32 14s ease-out infinite }
.fq2    { animation:fq2 14s ease-out infinite }
.fq15   { animation:fq15 14s ease-out infinite }
.fq27   { animation:fq27 14s ease-out infinite }
.fq39   { animation:fq39 14s ease-out infinite }
.gl26   { animation:gl26 14s linear infinite }
.gl34   { animation:gl34 14s linear infinite }
.in2    { animation-delay:.15s }
.in3    { animation-delay:.3s }
.in4    { animation:rise 1s cubic-bezier(.2,.7,.2,1) both }
.pp1    { animation:pp1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp5    { animation:pp5 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp16   { animation:pp16 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp23   { animation:pp23 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp31   { animation:pp31 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq1    { animation:pq1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq14   { animation:pq14 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq26   { animation:pq26 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq38   { animation:pq38 14s cubic-bezier(.2,.7,.2,1) infinite }
```

**Decorative SVGs** (width, height, viewBox):

```
132x12  viewBox="0 0 132 12"
1160x470  viewBox="0 0 1160 470"
16x16  viewBox="0 0 24 24"
```

**Mandala / orbit:**

```
class=rot 500x500
```

### Phone (`decode-phone.html`)

**Canvas wrappers** (`position: relative; width x height`):
- 346 x 196
- 346 x 650

**Route paths** (`pathLength="1"`), 3 unique:

```
d="M48 104 C48 146, 298 132, 298 174"
d="M298 270 C298 312, 48 298, 48 340"
d="M48 436 C48 478, 298 464, 298 506"
```

**Absolutely-positioned elements** (class, left, top, width, height):

```
pq1                L=0.0      T=8.0      W=96      H=96
fq2                L=112      T=4        W=234     H=-
pq14               L=250.0    T=174.0    W=96      H=96
fq15               L=0        T=170      W=234     H=-
pq26               L=0.0      T=340.0    W=96      H=96
fq27               L=112      T=326      W=234     H=-
pq38               L=250.0    T=506.0    W=96      H=96
fq39               L=0        T=492      W=234     H=-
```

**Animation classes** (31):

```
.dq4    { stroke-dasharray:1;animation:dq4 14s ease-in-out infinite }
.dq16   { stroke-dasharray:1;animation:dq16 14s ease-in-out infinite }
.dq28   { stroke-dasharray:1;animation:dq28 14s ease-in-out infinite }
.dr5    { stroke-dasharray:1;animation:dr5 14s ease-in-out infinite }
.dr12   { stroke-dasharray:1;animation:dr12 14s ease-in-out infinite }
.dr20   { stroke-dasharray:1;animation:dr20 14s ease-in-out infinite }
.fd2    { animation:fd2 14s ease-out infinite }
.fd6    { animation:fd6 14s ease-out infinite }
.fd9    { animation:fd9 14s ease-out infinite }
.fd17   { animation:fd17 14s ease-out infinite }
.fd24   { animation:fd24 14s ease-out infinite }
.fd27   { animation:fd27 14s ease-out infinite }
.fd32   { animation:fd32 14s ease-out infinite }
.fq2    { animation:fq2 14s ease-out infinite }
.fq15   { animation:fq15 14s ease-out infinite }
.fq27   { animation:fq27 14s ease-out infinite }
.fq39   { animation:fq39 14s ease-out infinite }
.gl26   { animation:gl26 14s linear infinite }
.gl34   { animation:gl34 14s linear infinite }
.in2    { animation-delay:.15s }
.in3    { animation-delay:.3s }
.in4    { animation:rise 1s cubic-bezier(.2,.7,.2,1) both }
.pp1    { animation:pp1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp5    { animation:pp5 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp16   { animation:pp16 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp23   { animation:pp23 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp31   { animation:pp31 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq1    { animation:pq1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq14   { animation:pq14 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq26   { animation:pq26 14s cubic-bezier(.2,.7,.2,1) infinite }
.pq38   { animation:pq38 14s cubic-bezier(.2,.7,.2,1) infinite }
```

**Decorative SVGs** (width, height, viewBox):

```
132x12  viewBox="0 0 132 12"
346x650  viewBox="0 0 346 650"
16x16  viewBox="0 0 24 24"
```

**Mandala / orbit:**

```
class=rot 330x330
```

---

## TASSO

### Laptop (`tasso-laptop.html`)

**Canvas wrappers** (`position: relative; width x height`):
- 600 x 226
- 1160 x 490

**Route paths** (`pathLength="1"`), 6 unique:

```
d="M152 130 C190 130, 189 166, 227 166"
d="M347 166 C385 166, 384 130, 422 130"
d="M542 130 C580 130, 579 166, 617 166"
d="M737 166 C775 166, 774 130, 812 130"
d="M932 130 C970 130, 969 166, 1007 166"
d="M0 130 H32"
```

**Absolutely-positioned elements** (class, left, top, width, height):

```
ph1                L=34.0     T=72.0     W=116     H=116
fh1                L=0        T=208      W=184     H=-
ph11               L=229.0    T=108.0    W=116     H=116
fh11               L=195      T=244      W=184     H=-
ph20               L=424.0    T=72.0     W=116     H=116
fh20               L=390      T=208      W=184     H=-
ph29               L=619.0    T=108.0    W=116     H=116
fh29               L=585      T=244      W=184     H=-
ph38               L=814.0    T=72.0     W=116     H=116
fh38               L=780      T=208      W=184     H=-
ph47               L=1009.0   T=108.0    W=116     H=116
fh47               L=975      T=244      W=184     H=-
```

**Animation classes** (37):

```
.dh3    { stroke-dasharray:1;animation:dh3 14s ease-in-out infinite }
.dh12   { stroke-dasharray:1;animation:dh12 14s ease-in-out infinite }
.dh21   { stroke-dasharray:1;animation:dh21 14s ease-in-out infinite }
.dh30   { stroke-dasharray:1;animation:dh30 14s ease-in-out infinite }
.dh39   { stroke-dasharray:1;animation:dh39 14s ease-in-out infinite }
.dr5    { stroke-dasharray:1;animation:dr5 14s ease-in-out infinite }
.dr12   { stroke-dasharray:1;animation:dr12 14s ease-in-out infinite }
.dr20   { stroke-dasharray:1;animation:dr20 14s ease-in-out infinite }
.fd2    { animation:fd2 14s ease-out infinite }
.fd6    { animation:fd6 14s ease-out infinite }
.fd9    { animation:fd9 14s ease-out infinite }
.fd17   { animation:fd17 14s ease-out infinite }
.fd24   { animation:fd24 14s ease-out infinite }
.fd27   { animation:fd27 14s ease-out infinite }
.fd32   { animation:fd32 14s ease-out infinite }
.fh1    { animation:fh1 14s ease-out infinite }
.fh11   { animation:fh11 14s ease-out infinite }
.fh20   { animation:fh20 14s ease-out infinite }
.fh29   { animation:fh29 14s ease-out infinite }
.fh38   { animation:fh38 14s ease-out infinite }
.fh47   { animation:fh47 14s ease-out infinite }
.gl26   { animation:gl26 14s linear infinite }
.gl34   { animation:gl34 14s linear infinite }
.in2    { animation-delay:.15s }
.in3    { animation-delay:.3s }
.in4    { animation:rise 1s cubic-bezier(.2,.7,.2,1) both }
.ph1    { animation:ph1 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph11   { animation:ph11 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph20   { animation:ph20 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph29   { animation:ph29 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph38   { animation:ph38 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph47   { animation:ph47 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp1    { animation:pp1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp5    { animation:pp5 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp16   { animation:pp16 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp23   { animation:pp23 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp31   { animation:pp31 14s cubic-bezier(.2,.7,.2,1) infinite }
```

**Decorative SVGs** (width, height, viewBox):

```
132x12  viewBox="0 0 132 12"
1160x490  viewBox="0 0 1160 490"
16x16  viewBox="0 0 24 24"
```

**Mandala / orbit:**

```
class=rot 500x500
```

### Phone (`tasso-phone.html`)

**Canvas wrappers** (`position: relative; width x height`):
- 346 x 196
- 346 x 788

**Route paths** (`pathLength="1"`), 5 unique:

```
d="M48 90 C48 120, 298 114, 298 144"
d="M298 228 C298 258, 48 252, 48 282"
d="M48 366 C48 396, 298 390, 298 420"
d="M298 504 C298 534, 48 528, 48 558"
d="M48 642 C48 672, 298 666, 298 696"
```

**Absolutely-positioned elements** (class, left, top, width, height):

```
ph1                L=6.0      T=6.0      W=84      H=84
fh1                L=104      T=14       W=242     H=-
ph11               L=256.0    T=144.0    W=84      H=84
fh11               L=0        T=152      W=242     H=-
ph20               L=6.0      T=282.0    W=84      H=84
fh20               L=104      T=290      W=242     H=-
ph29               L=256.0    T=420.0    W=84      H=84
fh29               L=0        T=428      W=242     H=-
ph38               L=6.0      T=558.0    W=84      H=84
fh38               L=104      T=566      W=242     H=-
ph47               L=256.0    T=696.0    W=84      H=84
fh47               L=0        T=704      W=242     H=-
```

**Animation classes** (37):

```
.dh3    { stroke-dasharray:1;animation:dh3 14s ease-in-out infinite }
.dh12   { stroke-dasharray:1;animation:dh12 14s ease-in-out infinite }
.dh21   { stroke-dasharray:1;animation:dh21 14s ease-in-out infinite }
.dh30   { stroke-dasharray:1;animation:dh30 14s ease-in-out infinite }
.dh39   { stroke-dasharray:1;animation:dh39 14s ease-in-out infinite }
.dr5    { stroke-dasharray:1;animation:dr5 14s ease-in-out infinite }
.dr12   { stroke-dasharray:1;animation:dr12 14s ease-in-out infinite }
.dr20   { stroke-dasharray:1;animation:dr20 14s ease-in-out infinite }
.fd2    { animation:fd2 14s ease-out infinite }
.fd6    { animation:fd6 14s ease-out infinite }
.fd9    { animation:fd9 14s ease-out infinite }
.fd17   { animation:fd17 14s ease-out infinite }
.fd24   { animation:fd24 14s ease-out infinite }
.fd27   { animation:fd27 14s ease-out infinite }
.fd32   { animation:fd32 14s ease-out infinite }
.fh1    { animation:fh1 14s ease-out infinite }
.fh11   { animation:fh11 14s ease-out infinite }
.fh20   { animation:fh20 14s ease-out infinite }
.fh29   { animation:fh29 14s ease-out infinite }
.fh38   { animation:fh38 14s ease-out infinite }
.fh47   { animation:fh47 14s ease-out infinite }
.gl26   { animation:gl26 14s linear infinite }
.gl34   { animation:gl34 14s linear infinite }
.in2    { animation-delay:.15s }
.in3    { animation-delay:.3s }
.in4    { animation:rise 1s cubic-bezier(.2,.7,.2,1) both }
.ph1    { animation:ph1 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph11   { animation:ph11 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph20   { animation:ph20 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph29   { animation:ph29 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph38   { animation:ph38 14s cubic-bezier(.2,.7,.2,1) infinite }
.ph47   { animation:ph47 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp1    { animation:pp1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp5    { animation:pp5 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp16   { animation:pp16 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp23   { animation:pp23 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp31   { animation:pp31 14s cubic-bezier(.2,.7,.2,1) infinite }
```

**Decorative SVGs** (width, height, viewBox):

```
132x12  viewBox="0 0 132 12"
346x788  viewBox="0 0 346 788"
16x16  viewBox="0 0 24 24"
```

**Mandala / orbit:**

```
class=rot 330x330
```

---

## WORKSHOPS

### Laptop (`workshops-laptop.html`)

**Canvas wrappers** (`position: relative; width x height`):
- 600 x 226
- 150 x 130

**Route paths** (`pathLength="1"`), 0 unique:

```
```

**Absolutely-positioned elements** (class, left, top, width, height):

```
```

**Animation classes** (20):

```
.dr5    { stroke-dasharray:1;animation:dr5 14s ease-in-out infinite }
.dr12   { stroke-dasharray:1;animation:dr12 14s ease-in-out infinite }
.dr20   { stroke-dasharray:1;animation:dr20 14s ease-in-out infinite }
.fd2    { animation:fd2 14s ease-out infinite }
.fd6    { animation:fd6 14s ease-out infinite }
.fd9    { animation:fd9 14s ease-out infinite }
.fd17   { animation:fd17 14s ease-out infinite }
.fd24   { animation:fd24 14s ease-out infinite }
.fd27   { animation:fd27 14s ease-out infinite }
.fd32   { animation:fd32 14s ease-out infinite }
.gl26   { animation:gl26 14s linear infinite }
.gl34   { animation:gl34 14s linear infinite }
.in2    { animation-delay:.15s }
.in3    { animation-delay:.3s }
.in4    { animation:rise 1s cubic-bezier(.2,.7,.2,1) both }
.pp1    { animation:pp1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp5    { animation:pp5 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp16   { animation:pp16 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp23   { animation:pp23 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp31   { animation:pp31 14s cubic-bezier(.2,.7,.2,1) infinite }
```

**Decorative SVGs** (width, height, viewBox):

```
132x12  viewBox="0 0 132 12"
16x16  viewBox="0 0 24 24"
```

**Mandala / orbit:**

```
class=rot 500x500
```

### Phone (`workshops-phone.html`)

**Canvas wrappers** (`position: relative; width x height`):
- 346 x 196

**Route paths** (`pathLength="1"`), 0 unique:

```
```

**Absolutely-positioned elements** (class, left, top, width, height):

```
```

**Animation classes** (20):

```
.dr5    { stroke-dasharray:1;animation:dr5 14s ease-in-out infinite }
.dr12   { stroke-dasharray:1;animation:dr12 14s ease-in-out infinite }
.dr20   { stroke-dasharray:1;animation:dr20 14s ease-in-out infinite }
.fd2    { animation:fd2 14s ease-out infinite }
.fd6    { animation:fd6 14s ease-out infinite }
.fd9    { animation:fd9 14s ease-out infinite }
.fd17   { animation:fd17 14s ease-out infinite }
.fd24   { animation:fd24 14s ease-out infinite }
.fd27   { animation:fd27 14s ease-out infinite }
.fd32   { animation:fd32 14s ease-out infinite }
.gl26   { animation:gl26 14s linear infinite }
.gl34   { animation:gl34 14s linear infinite }
.in2    { animation-delay:.15s }
.in3    { animation-delay:.3s }
.in4    { animation:rise 1s cubic-bezier(.2,.7,.2,1) both }
.pp1    { animation:pp1 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp5    { animation:pp5 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp16   { animation:pp16 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp23   { animation:pp23 14s cubic-bezier(.2,.7,.2,1) infinite }
.pp31   { animation:pp31 14s cubic-bezier(.2,.7,.2,1) infinite }
```

**Decorative SVGs** (width, height, viewBox):

```
132x12  viewBox="0 0 132 12"
16x16  viewBox="0 0 24 24"
```

**Mandala / orbit:**

```
class=rot 330x330
```
