// ocr.m — doc chu tren khung hinh bang Vision.
// Dung: ocr <file.png|jpg> [...]  -> moi file mot dong JSON.
// recognitionLevel=fast: tren may nay accurate tra ve rong (CRImageReaderError),
// fast van doc dung nhan ma mau FEFCFA/010002. Xem RESULT.md muc lech spec.
#import <Foundation/Foundation.h>
#import <Vision/Vision.h>
#import <ImageIO/ImageIO.h>

int main(int argc, const char **argv) {
  @autoreleasepool {
    for (int i = 1; i < argc; i++) {
      @autoreleasepool {
        NSString *path = [NSString stringWithUTF8String:argv[i]];
        NSURL *url = [NSURL fileURLWithPath:path];
        CGImageSourceRef src = CGImageSourceCreateWithURL((__bridge CFURLRef)url, NULL);
        CGImageRef cg = src ? CGImageSourceCreateImageAtIndex(src, 0, NULL) : NULL;
        if (!cg) {
          printf("{\"file\":\"%s\",\"error\":\"load\"}\n", argv[i]);
          continue;
        }
        VNImageRequestHandler *h = [[VNImageRequestHandler alloc] initWithCGImage:cg options:@{}];
        VNRecognizeTextRequest *req = [[VNRecognizeTextRequest alloc] init];
        req.recognitionLevel = VNRequestTextRecognitionLevelFast;
        req.usesLanguageCorrection = YES;
        req.recognitionLanguages = @[ @"en-US", @"vi-VT" ];
        NSError *err = nil;
        BOOL ok = [h performRequests:@[ req ] error:&err];
        NSMutableArray *out = [NSMutableArray array];
        if (ok) {
          for (VNRecognizedTextObservation *o in req.results) {
            VNRecognizedText *t = [[o topCandidates:1] firstObject];
            if (!t) continue;
            CGRect b = o.boundingBox;
            [out addObject:@{
              @"text" : t.string,
              @"conf" : @(t.confidence),
              @"x" : @(b.origin.x),
              @"y" : @(1.0 - b.origin.y - b.size.height),
              @"w" : @(b.size.width),
              @"h" : @(b.size.height)
            }];
          }
        }
        NSDictionary *d = @{
          @"file" : path,
          @"width" : @(CGImageGetWidth(cg)),
          @"height" : @(CGImageGetHeight(cg)),
          @"level" : @"fast",
          @"items" : out
        };
        NSData *jd = [NSJSONSerialization dataWithJSONObject:d options:0 error:nil];
        fwrite(jd.bytes, 1, jd.length, stdout);
        printf("\n");
        fflush(stdout);
      }
    }
  }
  return 0;
}
