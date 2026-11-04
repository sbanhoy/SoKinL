import {
  assertAttributes,
  createMarkupSurfaceFacet,
  textAttribute,
  optionalTextAttribute,
  type StructuredSurfaceHandler,
  type SurfaceResolvedReference
} from "@hypit/hypit/markup";
import { canonicalize, sameType } from "@hypit/hypit/protocol";
import { sealGraphFragment } from "@hypit/hypit/author";
import type { ProducerPackage } from "@hypit/hypit/producer";
import type { AdmissionPackage } from "@hypit/hypit/admission";
import type { ModuleManifest } from "@hypit/hypit/protocol";
import { compositionTypes } from "@hypit/composition";
import { timelineTypes, type Timeline } from "@hypit/timeline";
import { spatialTypes, type SpatialFrame } from "@hypit/spatial";
import { temporalTypes, type TemporalWindow } from "@hypit/temporal";
import {
  resolveTemporalContext,
  resolveTemporalWindowReference,
  temporalContextAttributeVocabulary,
  temporalWindowAttributeNames,
  temporalWindowAttributeVocabulary
} from "@hypit/temporal/markup";
import { createProducerPackageFacet } from "@hypit/hypit/producer";
import { createAdmissionPackageFacet } from "@hypit/hypit/admission";
import { renderOutroCta, defaultProps } from "./render.js";
import type { OutroCtaProps } from "./render.js";

const module = { name: "@sokinl/outro-cta", version: "1" } as const;
const producers = {
  render: { module, name: "render" }
};

export const manifest: ModuleManifest = {
  format: "hypit.module@1",
  ...module,
  dependencies: [
    compositionTypes.visualTrack,
    timelineTypes.timeline,
    spatialTypes.frame,
    temporalTypes.window
  ].map(type => ({ module: type.module })),
  types: [{ name: "Props" }],
  capabilities: [],
  producers: [
    {
      name: "render",
      inputs: [
        { name: "timeline", type: timelineTypes.timeline },
        { name: "within", type: spatialTypes.frame },
        { name: "window", type: temporalTypes.window },
        { name: "props", type: { module, name: "Props" } }
      ],
      outputs: [
        { name: "visual", type: compositionTypes.visualTrack }
      ],
      needs: []
    }
  ]
};

const inline = <T>(record: { value: { kind: string; value?: unknown } } | undefined): T => {
  if (record?.value.kind !== "inline") throw new Error("Component inputs must be inline values.");
  return record.value.value as T;
};
const value = (data: unknown) => ({ kind: "inline" as const, value: canonicalize(data) });

const component: ProducerPackage & AdmissionPackage = {
  producers: [
    {
      producer: producers.render,
      handler: ({ inputs }: any) => ({
        outputs: {
          visual: value(renderOutroCta(
            inline<Timeline>(inputs.timeline),
            inline<SpatialFrame>(inputs.within),
            inline<TemporalWindow>(inputs.window),
            inputs.props ? inline<OutroCtaProps>(inputs.props) : defaultProps
          ))
        },
        needs: {}
      })
    }
  ]
};

export const decodeSurface: StructuredSurfaceHandler = ({ element, resolveReference }) => {
  assertAttributes(element, ["id", "timeline", "within", ...temporalWindowAttributeNames, "badge", "question", "chipCta", "brandName", "brandTagline", "url"]);
  const id = textAttribute(element, "id");
  const context = resolveTemporalContext({ element, resolveReference });
  const window = resolveTemporalWindowReference({ element, resolveReference });
  const rawWithin = element.attributes["within"];
  if (typeof rawWithin !== "object" || rawWithin.kind !== "reference") throw new Error("within must be a reference");
  const within = resolveReference(rawWithin.path);
  if (within === undefined || !sameType(within.type, spatialTypes.frame)) throw new Error("within has wrong type");

  // Extract props from attributes with fallbacks
  const extractedProps: any = { ...defaultProps };
  
  const attr_badge = optionalTextAttribute(element, "badge");
  if (attr_badge !== undefined) extractedProps["badge"] = attr_badge;
  
  const attr_question = optionalTextAttribute(element, "question");
  if (attr_question !== undefined) extractedProps["question"] = attr_question;
  
  const attr_chipCta = optionalTextAttribute(element, "chipCta");
  if (attr_chipCta !== undefined) extractedProps["chipCta"] = attr_chipCta;
  
  const attr_brandName = optionalTextAttribute(element, "brandName");
  if (attr_brandName !== undefined) extractedProps["brandName"] = attr_brandName;
  
  const attr_brandTagline = optionalTextAttribute(element, "brandTagline");
  if (attr_brandTagline !== undefined) extractedProps["brandTagline"] = attr_brandTagline;
  
  const attr_url = optionalTextAttribute(element, "url");
  if (attr_url !== undefined) extractedProps["url"] = attr_url;
  

  const inputs = [
    { name: "timeline", type: timelineTypes.timeline },
    { name: "within", type: spatialTypes.frame },
    { name: "window", type: temporalTypes.window },
    { name: "props", type: { module, name: "Props" } }
  ];
  const bindings: Record<string, SurfaceResolvedReference["ref"]> = {
    timeline: context.timeline.ref,
    within: within.ref,
    window: window.ref,
    props: { kind: "record", id: `${id}.props` }
  };
  const input = (name: string) => ({ kind: "fragment-input" as const, name });
  const operation = (name: string) => ({ kind: "fragment-operation" as const, operation: name });
  const operations = [
    {
      id: "render",
      producer: producers.render,
      inputs: {
        timeline: input("timeline"),
        within: input("within"),
        window: input("window"),
        props: input("props")
      },
      result: { kind: "output" as const, name: "visual" }
    }
  ];
  const fragment = sealGraphFragment({
    inputs,
    operations,
    exports: [{ name: "visual", type: compositionTypes.visualTrack, root: operation("render") }]
  });
  return {
    records: [{
      id: `${id}.props`,
      type: { module, name: "Props" },
      value: value(extractedProps),
      range: element.range
    }],
    fragments: [fragment],
    components: [{ id, fragment: fragment.id, inputs: bindings, outputs: { visual: `${id}.visual` }, range: element.range }],
    exports: [`${id}.visual`]
  };
};

const declaration = {
  name: "scene",
  tag: "Scene",
  mode: "structured" as const,
  outputs: [compositionTypes.visualTrack, { module, name: "Props" }],
  vocabulary: {
    summary: "Outro engagement screen with closing discussion prompt and SoKinL AI brand signature",
    attributes: [
      ...temporalContextAttributeVocabulary,
      ...temporalWindowAttributeVocabulary,
      { name: "id", kind: "expression" as const, required: true, summary: "Scene ID" },
      { name: "within", kind: "expression" as const, required: true, summary: "Target frame" },
      ...["badge","question","chipCta","brandName","brandTagline","url"].map(name => ({ name, kind: "literal" as const, required: false, summary: name }))
    ],
    children: [],
    ports: [{ name: "visual", type: compositionTypes.visualTrack, summary: "Visual Track" }],
    example: '<component:Scene id="outro-cta" timeline={main.timeline} within={canvas.bounds} during={window}/>'
  }
};

export const hypitPackage = {
  format: "hypit.package@1" as const,
  modules: [{ manifest }],
  facets: [
    createProducerPackageFacet(component),
    createAdmissionPackageFacet(component),
    createMarkupSurfaceFacet({ module, declaration, handler: decodeSurface })
  ]
};
export default hypitPackage;
