import { Flex } from "@radix-ui/themes";
import { Suspense, lazy } from "react";
import { ConnectivityMatrixView } from "../components/ConnectivityMatrixView";
import { ConnectivityResultsTable } from "../components/ConnectivityResultsTable";
import { DiffusionResultsTable } from "../components/DiffusionResultsTable";
import { space } from "../theme/tokens";
import type { WorkspaceState } from "../api/types";
import { AnatomicalPage } from "./AnatomicalPage";
import { FullProcessingPage } from "./FullProcessingPage";
import { FunctionalPage } from "./FunctionalPage";
import { StagePage } from "./StagePage";

// Component review shows images, so it brings in NiiVue, which is big: download it only when opened.
const ComponentReviewPage = lazy(() => import("./ComponentReviewPage").then((m) => ({ default: m.ComponentReviewPage })));

/** The kind of processing chosen in the sidebar tree: Pipelines (the default), or one single step. */
export function ProcessPage({ ws, tab, state }: { ws: string; tab?: string; state: WorkspaceState | null }) {
  if (tab === "func") return <FunctionalPage ws={ws} state={state} />;
  if (tab === "mni") {
    return (
      <StagePage
        ws={ws}
        state={state}
        stage="standard_space"
        title="Standard space"
        description="Moves a subject's functional runs into standard (MNI) space, using the cleaned data when there is any."
      />
    );
  }
  if (tab === "conn") {
    return (
      <Flex direction="column" gap={space.section}>
        <StagePage
          ws={ws}
          state={state}
          stage="connectivity"
          title="Connectivity (ROI to ROI)"
          description="Extracts the average time series of every region of the chosen atlases from a subject's standard-space functional data (the cleaned data when there is any) and computes the correlation matrices (Pearson r and Fisher z)."
          hint="Choose one or more subjects that have a functional run in standard space."
          multi
        />
        <ConnectivityResultsTable ws={ws} />
        <ConnectivityMatrixView ws={ws} />
      </Flex>
    );
  }
  if (tab === "dwi") {
    return (
      <Flex direction="column" gap={space.section}>
        <StagePage
          ws={ws}
          state={state}
          stage="diffusion"
          title="Diffusion (ALPS)"
          description="Corrects a subject's diffusion scan, fits the diffusion tensor and computes the ALPS index (diffusion along perivascular spaces). It does not need the anatomical or functional processing. A T1 or T2 image is needed only if you choose registration through the structural image."
          hint="Choose one or more subjects with a diffusion scan."
          multi
        />
        <DiffusionResultsTable ws={ws} />
      </Flex>
    );
  }
  if (tab === "ica") {
    return (
      <Suspense fallback={<p>Loading the viewer…</p>}>
        <ComponentReviewPage ws={ws} />
      </Suspense>
    );
  }
  if (tab === "anat") return <AnatomicalPage ws={ws} state={state} />;
  return <FullProcessingPage ws={ws} state={state} />;
}
