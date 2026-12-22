import sys, pycolmap, pathlib, json, time
s=sys.argv[1]; f=sys.argv[2]; pr=sys.argv[3]=='1'; root=pathlib.Path('.'); out=root/'sfm'/(s+'f'+f); out.mkdir(parents=True,exist_ok=True)
db=out/'db.db'; db.unlink(missing_ok=True); t=time.time()
fo=pycolmap.FeatureExtractionOptions(); fo.num_threads=2
fo.sift.peak_threshold=0.002; fo.sift.max_num_features=3000
pycolmap.extract_features(db, root/'khung'/(s+'s'), camera_mode=pycolmap.CameraMode.SINGLE, reader_options=pycolmap.ImageReaderOptions(camera_model='SIMPLE_RADIAL',camera_params=f'{f},360,640,0.0'), extraction_options=fo)
pycolmap.match_sequential(db, pairing_options=pycolmap.SequentialPairingOptions(overlap=10,quadratic_overlap=True))
o=pycolmap.IncrementalPipelineOptions(); o.num_threads=2; o.ba_refine_focal_length=False; o.ba_refine_extra_params=False; o.multiple_models=False
m=pycolmap.incremental_mapping(db, root/'khung'/(s+'s'), out, options=o)
for k,r in m.items(): print(s,k,r.summary(),[c.params for c in r.cameras.values()],round(time.time()-t))
