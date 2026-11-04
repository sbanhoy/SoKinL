#import <Cocoa/Cocoa.h>
#import <CoreGraphics/CoreGraphics.h>
#import <CoreText/CoreText.h>
#include <math.h>
#include <unistd.h>

static const int W = 1080;
static const int H = 1920;
static const int FPS = 60;
static const int TOTAL_FRAMES = 900;

static double clampd(double v, double lo, double hi) {
    return v < lo ? lo : (v > hi ? hi : v);
}

static double lerpd(double a, double b, double t) {
    return a + (b - a) * clampd(t, 0.0, 1.0);
}

static double spring(double t, double damping, double stiffness) {
    if (t <= 0.0) return 0.0;
    if (t > 1.8) return 1.0;
    double omega = sqrt(stiffness);
    double zeta = damping / (2.0 * omega);
    if (zeta < 1.0) {
        double omegaD = omega * sqrt(1.0 - zeta * zeta);
        double env = exp(-zeta * omega * t);
        return 1.0 - env * (cos(omegaD * t) + (zeta * omega / omegaD) * sin(omegaD * t));
    }
    return 1.0 - exp(-omega * t);
}

static double easeOutCubic(double t) {
    t = clampd(t, 0.0, 1.0);
    double inv = 1.0 - t;
    return 1.0 - inv * inv * inv;
}

static CGColorRef rgb(CGColorSpaceRef cs, double r, double g, double b, double a) {
    CGFloat comps[4] = {r / 255.0, g / 255.0, b / 255.0, a};
    return CGColorCreate(cs, comps);
}

static void fillBackgroundGradient(CGContextRef ctx, CGColorSpaceRef cs,
                                   double r0, double g0, double b0,
                                   double r1, double g1, double b1,
                                   double r2, double g2, double b2,
                                   double cx, double cy, double radius) {
    CGColorRef c0 = rgb(cs, r0, g0, b0, 1.0);
    CGColorRef c1 = rgb(cs, r1, g1, b1, 1.0);
    CGColorRef c2 = rgb(cs, r2, g2, b2, 1.0);
    const void *vals[3] = {c0, c1, c2};
    CFArrayRef arr = CFArrayCreate(NULL, vals, 3, &kCFTypeArrayCallBacks);
    CGFloat locs[3] = {0.0, 0.55, 1.0};
    CGGradientRef grad = CGGradientCreateWithColors(cs, arr, locs);
    CGContextDrawRadialGradient(ctx, grad,
                                CGPointMake(cx, cy), 10.0,
                                CGPointMake(cx, cy), radius,
                                kCGGradientDrawsBeforeStartLocation | kCGGradientDrawsAfterEndLocation);
    CGGradientRelease(grad);
    CFRelease(arr);
    CGColorRelease(c0);
    CGColorRelease(c1);
    CGColorRelease(c2);
}

static void drawText(CGContextRef ctx, NSString *str, NSString *fontName, double size,
                     double x, double y, NSColor *color, int align, double tracking, BOOL shadowOn) {
    @autoreleasepool {
        NSFont *font = [NSFont fontWithName:fontName size:size];
        if (!font) font = [NSFont boldSystemFontOfSize:size];

        NSMutableDictionary *attrs = [NSMutableDictionary dictionary];
        attrs[NSFontAttributeName] = font;
        attrs[NSForegroundColorAttributeName] = color;
        attrs[NSKernAttributeName] = @(tracking);

        if (shadowOn) {
            NSShadow *sh = [[NSShadow alloc] init];
            sh.shadowColor = [NSColor colorWithCalibratedRed:0.06 green:0.02 blue:0.01 alpha:0.42];
            sh.shadowOffset = NSMakeSize(0, -10);
            sh.shadowBlurRadius = 24;
            attrs[NSShadowAttributeName] = sh;
        }

        NSAttributedString *attrStr = [[NSAttributedString alloc] initWithString:str attributes:attrs];
        NSSize sz = [attrStr size];
        double drawX = x;
        if (align == 1) drawX = x - sz.width * 0.5;
        else if (align == 2) drawX = x - sz.width;
        [attrStr drawAtPoint:NSMakePoint(drawX, y - sz.height * 0.5)];
    }
}

// =========================================================================
// REAL PHOTOGRAPHIC ÔNG THỌ CAN (public/ong-tho-cutout.png) + 3D LIGHTING & LID SPOUT
// =========================================================================
static CGImageRef getRealCanImage(void) {
    static CGImageRef sImg = NULL;
    if (!sImg) {
        CGDataProviderRef prov = CGDataProviderCreateWithFilename("public/ong-tho-cutout.png");
        if (prov) {
            sImg = CGImageCreateWithPNGDataProvider(prov, NULL, true, kCGRenderingIntentDefault);
            CGDataProviderRelease(prov);
        }
    }
    return sImg;
}

static void drawPhotorealOngThoCan(CGContextRef ctx, CGColorSpaceRef cs,
                                   double cx, double cy, double scale, double angleRad,
                                   BOOL hasOpenHole, double *outSpoutX, double *outSpoutY) {
    CGImageRef realCan = getRealCanImage();
    // Exact aspect ratio of public/ong-tho-cutout.png (586 x 723)
    double canW = 420.0;
    double canH = 518.0;
    CGRect canRect = CGRectMake(-canW * 0.5, -canH * 0.5, canW, canH);

    // Exact local coordinates of the punched hole on the top silver rim of the real can
    double lidY = canH * 0.468;
    double localSpoutX = -canW * 0.34;
    double localSpoutY = lidY;

    if (outSpoutX && outSpoutY) {
        *outSpoutX = cx + scale * (localSpoutX * cos(angleRad) - localSpoutY * sin(angleRad));
        *outSpoutY = cy + scale * (localSpoutX * sin(angleRad) + localSpoutY * cos(angleRad));
    }

    CGContextSaveGState(ctx);
    CGContextTranslateCTM(ctx, cx, cy);
    CGContextRotateCTM(ctx, angleRad);
    CGContextScaleCTM(ctx, scale, scale);

    // 1. Deep Studio Contact & Drop Shadow using the real can silhouette
    if (realCan) {
        CGContextSaveGState(ctx);
        CGColorRef shCol = rgb(cs, 12, 5, 2, 0.65);
        CGContextSetShadowWithColor(ctx, CGSizeMake(0, -28), 52.0, shCol);
        CGColorRelease(shCol);
        CGContextDrawImage(ctx, canRect, realCan);
        CGContextRestoreGState(ctx);

        // 2. Draw the Real Photographic Ông Thọ Can + Subtle 3D Cylindrical Studio Specular Sheen
        CGContextSaveGState(ctx);
        CGContextClipToMask(ctx, canRect, realCan);
        CGContextDrawImage(ctx, canRect, realCan);

        CGColorRef s0 = rgb(cs, 15, 5, 2, 0.22);
        CGColorRef s1 = rgb(cs, 255, 255, 255, 0.0);
        CGColorRef s2 = rgb(cs, 255, 252, 238, 0.24);
        CGColorRef s3 = rgb(cs, 255, 255, 255, 0.0);
        CGColorRef s4 = rgb(cs, 15, 5, 2, 0.26);
        const void *sVals[5] = {s0, s1, s2, s3, s4};
        CFArrayRef sArr = CFArrayCreate(NULL, sVals, 5, &kCFTypeArrayCallBacks);
        CGFloat sLocs[5] = {0.0, 0.18, 0.30, 0.62, 1.0};
        CGGradientRef sGrad = CGGradientCreateWithColors(cs, sArr, sLocs);
        CGContextDrawLinearGradient(ctx, sGrad, CGPointMake(-canW * 0.5, 0), CGPointMake(canW * 0.5, 0), 0);
        CGGradientRelease(sGrad);
        CFRelease(sArr);
        CGColorRelease(s0); CGColorRelease(s1); CGColorRelease(s2); CGColorRelease(s3); CGColorRelease(s4);
        CGContextRestoreGState(ctx);
    }

    // 3. When pouring (Scene 2), render the 3D tilted silver lid & punched triangular opening at top rim
    if (hasOpenHole) {
        double lidEllH = 52.0;
        CGRect outerLid = CGRectMake(-canW * 0.485, lidY - lidEllH * 0.5, canW * 0.97, lidEllH);
        CGRect innerLid = CGRectMake(-canW * 0.445, lidY - lidEllH * 0.38, canW * 0.89, lidEllH * 0.76);

        CGColorRef rimSilver = rgb(cs, 228, 224, 216, 1.0);
        CGContextSetFillColorWithColor(ctx, rimSilver);
        CGContextFillEllipseInRect(ctx, outerLid);
        CGColorRelease(rimSilver);

        CGColorRef tinRecess = rgb(cs, 192, 188, 180, 1.0);
        CGContextSetFillColorWithColor(ctx, tinRecess);
        CGContextFillEllipseInRect(ctx, innerLid);
        CGColorRelease(tinRecess);

        // Punched opening + creamy milk brimming out at (localSpoutX, localSpoutY)
        CGColorRef cavityDark = rgb(cs, 42, 22, 10, 0.95);
        CGContextSetFillColorWithColor(ctx, cavityDark);
        CGContextFillEllipseInRect(ctx, CGRectMake(localSpoutX - 30, localSpoutY - 13, 60, 26));
        CGColorRelease(cavityDark);

        CGColorRef milkLip = rgb(cs, 255, 248, 222, 1.0);
        CGContextSetFillColorWithColor(ctx, milkLip);
        CGContextFillEllipseInRect(ctx, CGRectMake(localSpoutX - 25, localSpoutY - 11, 50, 22));
        CGColorRelease(milkLip);
    }

    CGContextRestoreGState(ctx);
}

// Draw Saigon Iced Milk Coffee Glass (Ly Cà Phê Sữa Đá)
static void drawCoffeeGlass(CGContextRef ctx, CGColorSpaceRef cs, double cx, double cy, double scale, double stirProgress) {
    CGContextSaveGState(ctx);
    CGContextTranslateCTM(ctx, cx, cy);
    CGContextScaleCTM(ctx, scale, scale);

    double topW = 330.0;
    double botW = 240.0;
    double glassH = 470.0;

    CGMutablePathRef gPath = CGPathCreateMutable();
    CGPathMoveToPoint(gPath, NULL, -topW * 0.5, glassH * 0.5);
    CGPathAddLineToPoint(gPath, NULL, -botW * 0.5, -glassH * 0.5);
    CGPathAddQuadCurveToPoint(gPath, NULL, 0, -glassH * 0.5 - 28, botW * 0.5, -glassH * 0.5);
    CGPathAddLineToPoint(gPath, NULL, topW * 0.5, glassH * 0.5);
    CGPathCloseSubpath(gPath);

    CGContextSaveGState(ctx);
    CGColorRef sh = rgb(cs, 12, 6, 3, 0.5);
    CGContextSetShadowWithColor(ctx, CGSizeMake(0, -20), 40, sh);
    CGColorRelease(sh);
    CGColorRef glassTint = rgb(cs, 255, 250, 240, 0.25);
    CGContextSetFillColorWithColor(ctx, glassTint);
    CGContextAddPath(ctx, gPath);
    CGContextFillPath(ctx);
    CGColorRelease(glassTint);
    CGContextRestoreGState(ctx);

    CGContextSaveGState(ctx);
    CGContextAddPath(ctx, gPath);
    CGContextClip(ctx);

    double milkHeight = lerpd(145.0, 210.0, stirProgress);
    CGColorRef milkCol = rgb(cs, 255, 246, 220, 1.0);
    CGContextSetFillColorWithColor(ctx, milkCol);
    CGContextFillRect(ctx, CGRectMake(-topW, -glassH * 0.5 - 30, topW * 2, milkHeight));
    CGColorRelease(milkCol);

    CGColorRef cTop = rgb(cs, 48, 22, 10, 1.0);
    CGColorRef cMid = rgb(cs, 175, 98, 42, 1.0);
    CGColorRef cBot = rgb(cs, 255, 245, 218, 1.0);
    const void *cVals[3] = {cBot, cMid, cTop};
    CFArrayRef cArr = CFArrayCreate(NULL, cVals, 3, &kCFTypeArrayCallBacks);
    CGFloat cLocs[3] = {0.0, (CGFloat)clampd(0.35 + stirProgress * 0.35, 0.2, 0.8), 1.0};
    CGGradientRef cGrad = CGGradientCreateWithColors(cs, cArr, cLocs);
    CGContextDrawLinearGradient(ctx, cGrad,
                                CGPointMake(0, -glassH * 0.5 + 80),
                                CGPointMake(0, glassH * 0.42),
                                kCGGradientDrawsBeforeStartLocation | kCGGradientDrawsAfterEndLocation);
    CGGradientRelease(cGrad);
    CFRelease(cArr);
    CGColorRelease(cTop); CGColorRelease(cMid); CGColorRelease(cBot);

    CGColorRef swirlCol = rgb(cs, 255, 242, 208, 0.82);
    CGContextSetStrokeColorWithColor(ctx, swirlCol);
    CGContextSetLineWidth(ctx, 18.0);
    CGContextSetLineCap(ctx, kCGLineCapRound);
    for (int s = 0; s < 3; s++) {
        CGContextBeginPath(ctx);
        double baseY = -glassH * 0.28 + s * 82.0;
        double phase = stirProgress * 10.0 + s * 1.8;
        CGContextMoveToPoint(ctx, -110 + sin(phase) * 25, baseY);
        CGContextAddCurveToPoint(ctx,
                                 -40, baseY + cos(phase) * 42,
                                 40, baseY - sin(phase) * 42,
                                 110 + cos(phase) * 25, baseY + 18);
        CGContextStrokePath(ctx);
    }
    CGColorRelease(swirlCol);

    // Physical Stainless Steel Coffee Spoon (Submerged Bowl & Lower Shaft)
    if (stirProgress > 0.01 && stirProgress < 0.99) {
        CGContextSaveGState(ctx);
        double stirWave = sin(stirProgress * M_PI * 6.0);
        double spoonX = stirWave * 75.0;
        double spoonY = cos(stirProgress * M_PI * 6.0) * 20.0;
        double spoonTilt = -0.20 + stirWave * 0.25;

        CGContextTranslateCTM(ctx, spoonX, spoonY);
        CGContextRotateCTM(ctx, spoonTilt);

        // Submerged spoon bowl & shaft shadow
        CGContextSaveGState(ctx);
        CGColorRef spSh = rgb(cs, 10, 4, 2, 0.65);
        CGContextSetShadowWithColor(ctx, CGSizeMake(8, -8), 14.0, spSh);
        CGColorRelease(spSh);

        CGColorRef steelSub = rgb(cs, 212, 220, 228, 1.0);
        CGContextSetFillColorWithColor(ctx, steelSub);
        // Spoon bowl in the middle-bottom of the glass
        CGContextFillEllipseInRect(ctx, CGRectMake(-44, -155, 88, 110));
        // Spoon shaft going up toward the rim
        CGContextFillRect(ctx, CGRectMake(-13, -70, 26, glassH * 0.70));
        CGColorRelease(steelSub);
        CGContextRestoreGState(ctx);

        // Dark metallic contour stroke so the spoon stands out sharply against milk & ice
        CGColorRef steelEdge = rgb(cs, 75, 82, 92, 0.95);
        CGContextSetStrokeColorWithColor(ctx, steelEdge);
        CGContextSetLineWidth(ctx, 4.0);
        CGContextStrokeEllipseInRect(ctx, CGRectMake(-44, -155, 88, 110));
        CGContextStrokeRect(ctx, CGRectMake(-13, -70, 26, glassH * 0.70));
        CGColorRelease(steelEdge);

        // Bright white-silver specular reflection along the spoon shaft & bowl
        CGColorRef steelSpec = rgb(cs, 255, 255, 255, 0.95);
        CGContextSetFillColorWithColor(ctx, steelSpec);
        CGContextFillRect(ctx, CGRectMake(-5, -65, 7, glassH * 0.65));
        CGContextFillEllipseInRect(ctx, CGRectMake(-24, -138, 30, 72));
        CGColorRelease(steelSpec);

        // Creamy condensed milk swirl on the tip of the spoon bowl
        CGColorRef spoonCream = rgb(cs, 255, 244, 208, 0.92);
        CGContextSetFillColorWithColor(ctx, spoonCream);
        CGContextFillEllipseInRect(ctx, CGRectMake(-36, -152, 72, 54));
        CGColorRelease(spoonCream);

        CGContextRestoreGState(ctx);
    }

    CGColorRef iceFill = rgb(cs, 255, 252, 245, 0.32);
    CGColorRef iceStroke = rgb(cs, 255, 255, 255, 0.65);
    for (int ic = 0; ic < 5; ic++) {
        CGContextSaveGState(ctx);
        double ix = (ic % 2 == 0 ? -52.0 : 48.0) + sin(stirProgress * 6.0 + ic) * 18.0;
        double iy = -10.0 + ic * 42.0 + cos(stirProgress * 5.0 + ic) * 12.0;
        CGContextTranslateCTM(ctx, ix, iy);
        CGContextRotateCTM(ctx, 0.25 * ic + stirProgress * 1.2);
        CGRect iceRect = CGRectMake(-38, -34, 76, 68);
        CGPathRef icePath = CGPathCreateWithRoundedRect(iceRect, 14, 14, NULL);
        CGContextAddPath(ctx, icePath);
        CGContextSetFillColorWithColor(ctx, iceFill);
        CGContextFillPath(ctx);
        CGContextAddPath(ctx, icePath);
        CGContextSetStrokeColorWithColor(ctx, iceStroke);
        CGContextSetLineWidth(ctx, 2.5);
        CGContextStrokePath(ctx);
        CGPathRelease(icePath);
        CGContextRestoreGState(ctx);
    }
    CGColorRelease(iceFill);
    CGColorRelease(iceStroke);

    CGColorRef foamCol = rgb(cs, 238, 195, 135, 0.95);
    CGContextSetFillColorWithColor(ctx, foamCol);
    CGContextFillEllipseInRect(ctx, CGRectMake(-topW * 0.5, glassH * 0.36, topW, 44));
    CGColorRelease(foamCol);

    CGColorRef gSpec = rgb(cs, 255, 255, 255, 0.28);
    CGContextSetFillColorWithColor(ctx, gSpec);
    CGContextFillRect(ctx, CGRectMake(-topW * 0.36, -glassH * 0.45, 22, glassH * 0.85));
    CGColorRelease(gSpec);

    CGContextRestoreGState(ctx);

    CGColorRef rimStroke = rgb(cs, 255, 252, 245, 0.65);
    CGContextSetStrokeColorWithColor(ctx, rimStroke);
    CGContextSetLineWidth(ctx, 4.5);
    CGContextAddPath(ctx, gPath);
    CGContextStrokePath(ctx);
    CGColorRelease(rimStroke);
    CGPathRelease(gPath);

    // Upper Stainless Steel Spoon Handle Extending Above Glass Rim + Stirring Vortex Ring
    if (stirProgress > 0.01 && stirProgress < 0.99) {
        double stirWave = sin(stirProgress * M_PI * 6.0);
        double spoonX = stirWave * 75.0;
        double spoonY = cos(stirProgress * M_PI * 6.0) * 20.0;
        double spoonTilt = -0.20 + stirWave * 0.25;

        CGContextSaveGState(ctx);
        CGContextTranslateCTM(ctx, spoonX, spoonY);
        CGContextRotateCTM(ctx, spoonTilt);

        // Drop shadow for upper handle
        CGContextSaveGState(ctx);
        CGColorRef hSh = rgb(cs, 10, 4, 2, 0.60);
        CGContextSetShadowWithColor(ctx, CGSizeMake(8, -8), 16.0, hSh);
        CGColorRelease(hSh);

        CGMutablePathRef topHandle = CGPathCreateMutable();
        CGPathMoveToPoint(topHandle, NULL, -13.0, glassH * 0.35);
        CGPathAddLineToPoint(topHandle, NULL, -26.0, glassH * 0.88);
        CGPathAddQuadCurveToPoint(topHandle, NULL, 0.0, glassH * 0.96, 26.0, glassH * 0.88);
        CGPathAddLineToPoint(topHandle, NULL, 13.0, glassH * 0.35);
        CGPathCloseSubpath(topHandle);

        CGColorRef steelTop = rgb(cs, 228, 234, 242, 1.0);
        CGContextSetFillColorWithColor(ctx, steelTop);
        CGContextAddPath(ctx, topHandle);
        CGContextFillPath(ctx);
        CGColorRelease(steelTop);
        CGContextRestoreGState(ctx);

        CGColorRef steelEdge = rgb(cs, 70, 78, 88, 0.95);
        CGContextSetStrokeColorWithColor(ctx, steelEdge);
        CGContextSetLineWidth(ctx, 4.0);
        CGContextAddPath(ctx, topHandle);
        CGContextStrokePath(ctx);
        CGColorRelease(steelEdge);

        // Specular highlight strip on upper spoon handle
        CGColorRef hiStrip = rgb(cs, 255, 255, 255, 0.96);
        CGContextSetFillColorWithColor(ctx, hiStrip);
        CGContextFillRect(ctx, CGRectMake(-6.0, glassH * 0.36, 8.0, glassH * 0.50));
        CGColorRelease(hiStrip);

        CGPathRelease(topHandle);
        CGContextRestoreGState(ctx);

        // Glowing golden motion-trail ellipse around the stirring spoon at rim level
        CGColorRef ringCol = rgb(cs, 255, 224, 130, 0.85);
        CGContextSetStrokeColorWithColor(ctx, ringCol);
        CGContextSetLineWidth(ctx, 6.0);
        CGContextStrokeEllipseInRect(ctx, CGRectMake(-135, glassH * 0.42 - 24, 270, 48));
        CGColorRelease(ringCol);
    }

    CGContextRestoreGState(ctx);
}

static void drawBanhMiDip(CGContextRef ctx, CGColorSpaceRef cs, double cx, double cy, double dipProgress) {
    CGContextSaveGState(ctx);
    CGContextTranslateCTM(ctx, cx, cy);

    double saucerY = -175.0;
    CGColorRef saucerShadow = rgb(cs, 20, 10, 4, 0.38);
    CGContextSetFillColorWithColor(ctx, saucerShadow);
    CGContextFillEllipseInRect(ctx, CGRectMake(-285, saucerY - 62, 570, 110));
    CGColorRelease(saucerShadow);

    CGColorRef porcelain = rgb(cs, 248, 244, 236, 1.0);
    CGContextSetFillColorWithColor(ctx, porcelain);
    CGContextFillEllipseInRect(ctx, CGRectMake(-275, saucerY - 48, 550, 96));
    CGColorRelease(porcelain);

    CGColorRef milkPool = rgb(cs, 255, 236, 182, 1.0);
    CGContextSetFillColorWithColor(ctx, milkPool);
    CGContextFillEllipseInRect(ctx, CGRectMake(-220, saucerY - 34, 440, 68));

    double rippleScale = 0.5 + 0.5 * sin(dipProgress * 8.0);
    CGColorRef rippleCol = rgb(cs, 232, 178, 82, 0.75);
    CGContextSetStrokeColorWithColor(ctx, rippleCol);
    CGContextSetLineWidth(ctx, 5.0);
    CGContextStrokeEllipseInRect(ctx, CGRectMake(-150 * rippleScale, saucerY - 22 * rippleScale, 300 * rippleScale, 44 * rippleScale));
    CGColorRelease(rippleCol);

    double dipY = lerpd(95.0, -25.0, sin(dipProgress * M_PI));
    CGContextSaveGState(ctx);
    CGContextTranslateCTM(ctx, 25.0, dipY + 55.0);
    CGContextRotateCTM(ctx, -0.38);

    CGMutablePathRef breadPath = CGPathCreateMutable();
    CGPathMoveToPoint(breadPath, NULL, -210, 0);
    CGPathAddCurveToPoint(breadPath, NULL, -120, 115, 120, 115, 210, 0);
    CGPathAddCurveToPoint(breadPath, NULL, 120, -105, -120, -105, -210, 0);
    CGPathCloseSubpath(breadPath);

    CGColorRef crustBase = rgb(cs, 218, 132, 38, 1.0);
    CGContextSetFillColorWithColor(ctx, crustBase);
    CGContextAddPath(ctx, breadPath);
    CGContextFillPath(ctx);
    CGColorRelease(crustBase);

    CGColorRef crumbCol = rgb(cs, 255, 245, 222, 0.92);
    CGContextSetFillColorWithColor(ctx, crumbCol);
    CGContextFillEllipseInRect(ctx, CGRectMake(-110, 12, 220, 42));
    CGColorRelease(crumbCol);

    CGContextSetFillColorWithColor(ctx, milkPool);
    CGContextFillEllipseInRect(ctx, CGRectMake(-215, -48, 125, 96));

    CGPathRelease(breadPath);
    CGContextRestoreGState(ctx);

    CGContextSetStrokeColorWithColor(ctx, milkPool);
    CGContextSetLineWidth(ctx, 18.0);
    CGContextSetLineCap(ctx, kCGLineCapRound);
    CGContextBeginPath(ctx);
    CGContextMoveToPoint(ctx, -110, dipY - 10);
    CGContextAddQuadCurveToPoint(ctx, -95, (dipY + saucerY) * 0.5, -105, saucerY);
    CGContextStrokePath(ctx);

    CGColorRef crumbFlake = rgb(cs, 228, 148, 48, 0.9);
    CGContextSetFillColorWithColor(ctx, crumbFlake);
    for (int c = 0; c < 10; c++) {
        double ang = c * 0.62 + dipProgress * 2.5;
        double rad = 180.0 + (c % 3) * 55.0 + dipProgress * 45.0;
        double fx = cos(ang) * rad;
        double fy = sin(ang) * rad * 0.6 + 20.0;
        CGContextFillEllipseInRect(ctx, CGRectMake(fx, fy, 12 - (c % 3) * 2, 9));
    }
    CGColorRelease(crumbFlake);
    CGColorRelease(milkPool);

    CGContextRestoreGState(ctx);
}

int main(int argc, const char * argv[]) {
    @autoreleasepool {
        CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
        size_t bytesPerRow = W * 4;
        size_t frameBytes = W * H * 4;
        uint8_t *buf = (uint8_t *)malloc(frameBytes);

        CGContextRef ctx = CGBitmapContextCreate(buf, W, H, 8, bytesPerRow, cs, (CGBitmapInfo)kCGImageAlphaPremultipliedLast);
        NSGraphicsContext *nsCtx = [NSGraphicsContext graphicsContextWithCGContext:ctx flipped:NO];
        [NSGraphicsContext setCurrentContext:nsCtx];

        NSColor *ivory = [NSColor colorWithCalibratedRed:0.99 green:0.97 blue:0.93 alpha:1.0];
        NSColor *warmGold = [NSColor colorWithCalibratedRed:1.0 green:0.76 blue:0.16 alpha:1.0];
        NSColor *crimsonText = [NSColor colorWithCalibratedRed:0.78 green:0.11 blue:0.14 alpha:1.0];
        NSColor *espressoText = [NSColor colorWithCalibratedRed:0.11 green:0.06 blue:0.03 alpha:1.0];

        for (int frame = 0; frame < TOTAL_FRAMES; frame++) {
            @autoreleasepool {
                double t = (double)frame / (double)FPS;
                double beatPhase = t * (132.0 / 60.0);
                double beatPulse = pow(fmax(0.0, sin(beatPhase * M_PI * 2.0)), 4.0);

                CGContextSaveGState(ctx);

                // =========================================================================
                // SCENE 1 (0.0s - 2.2s | Frames 0 - 131): CÚ GÕ BỪNG TỈNH
                // =========================================================================
                if (frame < 132) {
                    if (frame < 84) {
                        fillBackgroundGradient(ctx, cs,
                                               42, 28, 20,
                                               24, 15, 10,
                                               12, 7, 5,
                                               W * 0.5, H * 0.5, 1100.0);

                        double s1 = spring(t, 12.0, 160.0);
                        drawText(ctx, @"Chuyện thật như đùa...", @"Georgia-BoldItalic", 68,
                                 W * 0.5, H * 0.62 + (1.0 - s1) * 60.0,
                                 warmGold, 1, 0.5, YES);

                        if (frame >= 36) {
                            double s2 = spring((frame - 36) / 60.0, 11.0, 170.0);
                            drawText(ctx, @"ÔNG THỌ KHÔNG CÓ SỮA?", @"AvenirNext-Heavy", 74,
                                     W * 0.5, H * 0.49 - (1.0 - s2) * 50.0,
                                     ivory, 1, -2.0, YES);
                        }

                        double lidClose = clampd((t - 0.9) * 1.1, 0.0, 0.38);
                        if (lidClose > 0.0) {
                            CGColorRef darkLid = rgb(cs, 10, 5, 3, 0.92);
                            CGContextSetFillColorWithColor(ctx, darkLid);
                            CGContextFillRect(ctx, CGRectMake(0, H * (1.0 - lidClose), W, H * lidClose));
                            CGContextFillRect(ctx, CGRectMake(0, 0, W, H * lidClose));
                            CGColorRelease(darkLid);
                        }
                    } else {
                        double dt = (frame - 84) / 60.0;
                        double punch = spring(dt, 9.0, 220.0);

                        fillBackgroundGradient(ctx, cs,
                                               255, 215, 95,
                                               196, 30, 36,
                                               95, 12, 16,
                                               W * 0.5, H * 0.52, 1150.0);

                        CGContextSaveGState(ctx);
                        CGContextTranslateCTM(ctx, W * 0.5, H * 0.52);
                        CGContextRotateCTM(ctx, dt * 1.2);
                        CGColorRef rayCol = rgb(cs, 255, 244, 210, 0.18);
                        CGContextSetFillColorWithColor(ctx, rayCol);
                        for (int r = 0; r < 18; r++) {
                            double a1 = r * (M_PI * 2.0 / 18.0);
                            double a2 = a1 + (M_PI / 18.0) * 0.5;
                            CGContextBeginPath(ctx);
                            CGContextMoveToPoint(ctx, 0, 0);
                            CGContextAddLineToPoint(ctx, cos(a1) * 1400, sin(a1) * 1400);
                            CGContextAddLineToPoint(ctx, cos(a2) * 1400, sin(a2) * 1400);
                            CGContextClosePath(ctx);
                            CGContextFillPath(ctx);
                        }
                        CGColorRelease(rayCol);
                        CGContextRestoreGState(ctx);

                        // Real Ông Thọ Can popping up at bottom-center with spring physics
                        drawPhotorealOngThoCan(ctx, cs,
                                               W * 0.5,
                                               H * 0.30 - (1.0 - punch) * 280.0,
                                               1.12 * clampd(punch, 0.2, 1.15),
                                               sin(dt * 8.0) * 0.06,
                                               YES,
                                               NULL, NULL);

                        CGContextSaveGState(ctx);
                        CGContextTranslateCTM(ctx, W * 0.5, H * 0.73);
                        double sc = 0.4 + 0.68 * punch;
                        CGContextScaleCTM(ctx, sc, sc);
                        drawText(ctx, @"NHƯNG CÓ SỮA ÔNG THỌ!", @"AvenirNext-Heavy", 76,
                                 0, 35, ivory, 1, -3.5, YES);
                        drawText(ctx, @"Bật nắp là tỉnh giấc!", @"Georgia-BoldItalic", 56,
                                 0, -95, warmGold, 1, 0.5, YES);
                        CGContextRestoreGState(ctx);
                    }
                }
                // =========================================================================
                // SCENE 2 (2.2s - 5.2s | Frames 132 - 311): CẬN CẢNH RÓT SỮA TỪ ĐÚNG MIỆNG LON
                // =========================================================================
                else if (frame < 312) {
                    double dt = (frame - 132) / 60.0;
                    double enter = spring(dt, 11.0, 150.0);

                    fillBackgroundGradient(ctx, cs,
                                           255, 248, 232,
                                           248, 224, 172,
                                           222, 165, 82,
                                           W * 0.5, H * 0.55, 1200.0);

                    // 1. Draw the Tilted Photorealistic Can FIRST and retrieve EXACT spout coordinates (spoutX, spoutY)
                    // on the top lid's punched hole!
                    double canCX = W * 0.78 + (1.0 - enter) * 120.0;
                    double canCY = H * 0.74 + (1.0 - enter) * 100.0;
                    double canTilt = 0.96 + sin(dt * 2.2) * 0.035; // Tilted so top lid faces upper-left & lower-left rim pours down
                    double spoutX = 0.0;
                    double spoutY = 0.0;

                    drawPhotorealOngThoCan(ctx, cs,
                                           canCX, canCY,
                                           0.90,
                                           canTilt,
                                           YES,
                                           &spoutX, &spoutY);

                    // 2. Draw the Glossy Condensed Milk Stream emerging DIRECTLY from (spoutX, spoutY) IN FRONT of the lid!
                    double streamBottomY = lerpd(spoutY, H * 0.12, easeOutCubic(clampd(dt * 1.7, 0.0, 1.0)));
                    double targetPoolX = W * 0.52;

                    // Parabolic gravity curve from the punched hole on the lid down to the bottom pool
                    double ctrl1X = spoutX - 95.0 + sin(dt * 5.0) * 14.0;
                    double ctrl1Y = spoutY - 45.0; // Arcing slightly out from the rim lip then falling vertically
                    double ctrl2X = targetPoolX + cos(dt * 4.5) * 22.0;
                    double ctrl2Y = H * 0.36;

                    // Outer golden-cream depth shadow of milk stream
                    CGColorRef streamShadow = rgb(cs, 214, 148, 48, 0.50);
                    CGContextSetStrokeColorWithColor(ctx, streamShadow);
                    CGContextSetLineWidth(ctx, 56.0);
                    CGContextSetLineCap(ctx, kCGLineCapRound);
                    CGContextBeginPath(ctx);
                    CGContextMoveToPoint(ctx, spoutX, spoutY);
                    CGContextAddCurveToPoint(ctx, ctrl1X, ctrl1Y, ctrl2X, ctrl2Y, targetPoolX, streamBottomY);
                    CGContextStrokePath(ctx);
                    CGColorRelease(streamShadow);

                    // Core creamy condensed milk stream
                    CGColorRef milkStream = rgb(cs, 255, 249, 226, 1.0);
                    CGContextSetStrokeColorWithColor(ctx, milkStream);
                    CGContextSetLineWidth(ctx, 44.0);
                    CGContextBeginPath(ctx);
                    CGContextMoveToPoint(ctx, spoutX, spoutY);
                    CGContextAddCurveToPoint(ctx, ctrl1X, ctrl1Y, ctrl2X, ctrl2Y, targetPoolX, streamBottomY);
                    CGContextStrokePath(ctx);

                    // Glossy white specular ribbon along the pouring milk stream
                    CGColorRef streamHi = rgb(cs, 255, 255, 255, 0.88);
                    CGContextSetStrokeColorWithColor(ctx, streamHi);
                    CGContextSetLineWidth(ctx, 14.0);
                    CGContextBeginPath(ctx);
                    CGContextMoveToPoint(ctx, spoutX - 4, spoutY + 2);
                    CGContextAddCurveToPoint(ctx, ctrl1X - 8, ctrl1Y, ctrl2X - 8, ctrl2Y, targetPoolX - 6, streamBottomY);
                    CGContextStrokePath(ctx);
                    CGColorRelease(streamHi);

                    // Folding Condensed Milk Ribbons piling up at the bottom
                    if (dt > 0.30) {
                        double poolGrow = clampd((dt - 0.30) / 2.2, 0.0, 1.0);
                        for (int fold = 0; fold < 4; fold++) {
                            double fw = (520.0 - fold * 95.0) * (0.5 + 0.5 * poolGrow);
                            double fh = 68.0 - fold * 10.0;
                            double fx = targetPoolX + sin(dt * 4.2 + fold) * 22.0;
                            double fy = H * 0.11 + fold * 32.0 * poolGrow;
                            CGContextSetFillColorWithColor(ctx, milkStream);
                            CGContextFillEllipseInRect(ctx, CGRectMake(fx - fw * 0.5, fy - fh * 0.5, fw, fh));
                        }
                    }
                    CGColorRelease(milkStream);

                    // 3. Editorial Typography on Left Side
                    double ty = (1.0 - enter) * 70.0;
                    drawText(ctx, @"Sữa chảy sánh đôi,", @"Georgia-BoldItalic", 64,
                             68, H * 0.62 - ty, crimsonText, 0, 0.0, NO);
                    drawText(ctx, @"NGỌT ĐẬM", @"AvenirNext-Heavy", 114,
                             64, H * 0.53 - ty, espressoText, 0, -2.5, NO);
                    drawText(ctx, @"ĐẦU MÔI.", @"AvenirNext-Heavy", 114,
                             64, H * 0.45 - ty, crimsonText, 0, -2.5, NO);
                }
                // =========================================================================
                // SCENE 3 (5.2s - 8.2s | Frames 312 - 491): CÀ PHÊ SỮA ĐÁ SÀI GÒN
                // =========================================================================
                else if (frame < 492) {
                    double dt = (frame - 312) / 60.0;
                    double enter = spring(dt, 11.0, 160.0);
                    double stirProg = clampd(0.03 + (dt / 3.0) * 0.94, 0.03, 0.97);

                    fillBackgroundGradient(ctx, cs,
                                           215, 132, 48,
                                           88, 38, 16,
                                           22, 11, 6,
                                           W * 0.5, H * 0.44, 1180.0);

                    drawCoffeeGlass(ctx, cs,
                                    W * 0.5,
                                    H * 0.36 - (1.0 - enter) * 160.0,
                                    1.22 + beatPulse * 0.03,
                                    stirProg);

                    CGColorRef dropLight = rgb(cs, 255, 242, 210, 0.9);
                    CGColorRef dropCoffee = rgb(cs, 168, 92, 34, 0.9);
                    for (int sp = 0; sp < 12; sp++) {
                        double ang = M_PI * 0.15 + (sp / 11.0) * M_PI * 0.7;
                        double dist = 240.0 + sin(dt * 4.5 + sp) * 55.0 + (sp % 3) * 38.0;
                        double sx = W * 0.5 + cos(ang) * dist * 1.1;
                        double sy = H * 0.50 + sin(ang) * dist * 0.65;
                        CGContextSetFillColorWithColor(ctx, (sp % 2 == 0) ? dropLight : dropCoffee);
                        CGContextFillEllipseInRect(ctx, CGRectMake(sx - 10, sy - 10, 20, 20));
                    }
                    CGColorRelease(dropLight);
                    CGColorRelease(dropCoffee);

                    double ty = (1.0 - enter) * 65.0;
                    drawText(ctx, @"Cà phê thêm đá,", @"Georgia-BoldItalic", 62,
                             W * 0.5, H * 0.84 + ty, warmGold, 1, 0.5, YES);
                    drawText(ctx, @"KHUẤY MỘT VÒNG", @"AvenirNext-Heavy", 104,
                             W * 0.5, H * 0.75 + ty, ivory, 1, -2.5, YES);
                    drawText(ctx, @"TỈNH CẢ NGƯỜI!", @"AvenirNext-Heavy", 108,
                             W * 0.5, H * 0.66 + ty, warmGold, 1, -2.5, YES);
                }
                // =========================================================================
                // SCENE 4 (8.2s - 11.2s | Frames 492 - 671): BÁNH MÌ NÓNG GIÒN CHẤM SỮA
                // =========================================================================
                else if (frame < 672) {
                    double dt = (frame - 492) / 60.0;
                    double enter = spring(dt, 11.0, 165.0);
                    double dipProg = clampd(dt / 2.8, 0.0, 1.0);

                    fillBackgroundGradient(ctx, cs,
                                           255, 212, 102,
                                           198, 32, 38,
                                           112, 14, 18,
                                           W * 0.5, H * 0.42, 1200.0);

                    drawBanhMiDip(ctx, cs,
                                  W * 0.5 + (1.0 - enter) * 180.0,
                                  H * 0.38,
                                  dipProg);

                    double ty = (1.0 - enter) * 60.0;
                    drawText(ctx, @"Bánh mì nóng giòn,", @"Georgia-BoldItalic", 60,
                             W * 0.5, H * 0.84 + ty, warmGold, 1, 0.5, YES);
                    drawText(ctx, @"CHẤM ĐẪM SỮA", @"AvenirNext-Heavy", 106,
                             W * 0.5, H * 0.75 + ty, ivory, 1, -2.5, YES);
                    drawText(ctx, @"NGON TRÒN VỊ!", @"AvenirNext-Heavy", 106,
                             W * 0.5, H * 0.66 + ty, warmGold, 1, -2.5, YES);
                }
                // =========================================================================
                // SCENE 5 (11.2s - 12.8s | Frames 672 - 767): NHỊP ĐẬP NĂNG LƯỢNG (STOMP CUTS)
                // =========================================================================
                else if (frame < 768) {
                    int subCut = (frame - 672) / 32;
                    double localT = ((frame - 672) % 32) / 60.0;
                    double stomp = spring(localT, 9.0, 240.0);
                    double sc = 0.65 + 0.35 * stomp;

                    if (subCut == 0) {
                        fillBackgroundGradient(ctx, cs, 255, 250, 240, 248, 236, 212, 232, 210, 175, W * 0.5, H * 0.5, 1100);
                        CGContextSaveGState(ctx);
                        CGContextTranslateCTM(ctx, W * 0.5, H * 0.52);
                        CGContextScaleCTM(ctx, sc, sc);
                        drawText(ctx, @"ĐẬM VỊ.", @"AvenirNext-Heavy", 172, 0, 20, crimsonText, 1, -3.5, NO);
                        drawText(ctx, @"Không pha lẫn.", @"Georgia-BoldItalic", 64, 0, -105, espressoText, 1, 0.5, NO);
                        CGContextRestoreGState(ctx);
                    } else if (subCut == 1) {
                        fillBackgroundGradient(ctx, cs, 58, 30, 16, 28, 14, 8, 14, 7, 4, W * 0.5, H * 0.5, 1100);
                        CGContextSaveGState(ctx);
                        CGContextTranslateCTM(ctx, W * 0.5, H * 0.52);
                        CGContextScaleCTM(ctx, sc, sc);
                        drawText(ctx, @"SÁNH MỊN.", @"AvenirNext-Heavy", 162, 0, 20, warmGold, 1, -3.5, YES);
                        drawText(ctx, @"Chuẩn vị từ 1976.", @"Georgia-BoldItalic", 64, 0, -105, ivory, 1, 0.5, YES);
                        CGContextRestoreGState(ctx);
                    } else {
                        fillBackgroundGradient(ctx, cs, 224, 48, 42, 182, 22, 28, 98, 10, 14, W * 0.5, H * 0.5, 1100);
                        CGContextSaveGState(ctx);
                        CGContextTranslateCTM(ctx, W * 0.5, H * 0.52);
                        CGContextScaleCTM(ctx, sc, sc);
                        drawText(ctx, @"LÊN DÂY CÓT!", @"AvenirNext-Heavy", 136, 0, 20, ivory, 1, -3.0, YES);
                        drawText(ctx, @"Sẵn sàng cho ngày mới.", @"Georgia-BoldItalic", 60, 0, -105, warmGold, 1, 0.5, YES);
                        CGContextRestoreGState(ctx);
                    }
                }
                // =========================================================================
                // SCENE 6 (12.8s - 15.0s | Frames 768 - 899): HERO PACKSHOT ĐẶT BÀN
                // =========================================================================
                else {
                    double dt = (frame - 768) / 60.0;
                    double landSpring = spring(dt, 11.0, 180.0);

                    fillBackgroundGradient(ctx, cs,
                                           255, 236, 165,
                                           202, 32, 38,
                                           48, 12, 10,
                                           W * 0.5, H * 0.54, 1250.0);

                    double tableY = H * 0.24;
                    CGColorRef woodTop = rgb(cs, 118, 64, 32, 1.0);
                    CGContextSetFillColorWithColor(ctx, woodTop);
                    CGContextFillRect(ctx, CGRectMake(0, 0, W, tableY));
                    CGColorRelease(woodTop);

                    CGColorRef tableHighlight = rgb(cs, 238, 182, 98, 0.65);
                    CGContextSetFillColorWithColor(ctx, tableHighlight);
                    CGContextFillRect(ctx, CGRectMake(0, tableY - 5, W, 5));
                    CGColorRelease(tableHighlight);

                    drawCoffeeGlass(ctx, cs,
                                    W * 0.73 + (1.0 - landSpring) * 90.0,
                                    tableY + 195.0,
                                    0.76,
                                    0.999);

                    double dropY = (1.0 - landSpring) * 260.0;
                    drawPhotorealOngThoCan(ctx, cs,
                                           W * 0.38,
                                           tableY + 235.0 + dropY,
                                           1.14,
                                           0.0,
                                           NO,
                                           NULL, NULL);

                    double textY = (1.0 - landSpring) * 55.0;
                    drawText(ctx, @"SỮA ĐẶC ÔNG THỌ", @"AvenirNext-Heavy", 102,
                             W * 0.5, H * 0.83 + textY, ivory, 1, -1.5, YES);

                    drawText(ctx, @"Ngọt lành sáng nay, hứng khởi cả ngày.", @"Georgia-BoldItalic", 48,
                             W * 0.5, H * 0.74 + textY, warmGold, 1, 0.5, YES);
                }

                CGContextRestoreGState(ctx);
                write(STDOUT_FILENO, buf, frameBytes);
            }
        }

        CGContextRelease(ctx);
        CGColorSpaceRelease(cs);
        free(buf);
    }
    return 0;
}
