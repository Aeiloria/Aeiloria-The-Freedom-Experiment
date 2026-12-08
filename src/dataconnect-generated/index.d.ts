import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface CounterfactualBranch_Key {
  id: UUIDString;
  __typename?: 'CounterfactualBranch_Key';
}

export interface CreateComparisonReportData {
  targetComparisonReport_insert: TargetComparisonReport_Key;
}

export interface CreateComparisonReportVariables {
  branchId: UUIDString;
  sealedReferenceName: string;
  overallConvergenceScore?: number | null;
  verdict: string;
  scientificCritique?: string | null;
}

export interface CreateCounterfactualBranchData {
  counterfactualBranch_insert: CounterfactualBranch_Key;
}

export interface CreateCounterfactualBranchVariables {
  runId: UUIDString;
  name: string;
  forkTimestep: number;
  divergenceTrigger: string;
  dominantPhase: string;
}

export interface CreateSimulationRunData {
  simulationRun_insert: SimulationRun_Key;
}

export interface CreateSimulationRunVariables {
  name: string;
  seed?: number | null;
  notes?: string | null;
}

export interface GetSimulationRunData {
  simulationRun?: {
    id: UUIDString;
    name: string;
    status: string;
    seed?: number | null;
    totalTimesteps?: number | null;
    notes?: string | null;
    createdAt: TimestampString;
    updatedAt: TimestampString;
    branches: ({
      id: UUIDString;
      name: string;
      forkTimestep: number;
      currentTimestep: number;
      status: string;
      divergenceTrigger: string;
      dominantPhase: string;
      stabilityScore?: number | null;
      freedomScore?: number | null;
      createdAt: TimestampString;
    } & CounterfactualBranch_Key)[];
  } & SimulationRun_Key;
}

export interface GetSimulationRunVariables {
  id: UUIDString;
}

export interface ListBranchesByRunData {
  counterfactualBranches: ({
    id: UUIDString;
    name: string;
    forkTimestep: number;
    currentTimestep: number;
    status: string;
    divergenceTrigger: string;
    dominantPhase: string;
    stabilityScore?: number | null;
    freedomScore?: number | null;
    createdAt: TimestampString;
  } & CounterfactualBranch_Key)[];
}

export interface ListBranchesByRunVariables {
  runId: UUIDString;
}

export interface ListComparisonReportsData {
  targetComparisonReports: ({
    id: UUIDString;
    sealedReferenceName: string;
    overallConvergenceScore?: number | null;
    verdict: string;
    scientificCritique?: string | null;
    createdAt: TimestampString;
  } & TargetComparisonReport_Key)[];
}

export interface ListComparisonReportsVariables {
  branchId: UUIDString;
}

export interface ListSimulationRunsData {
  simulationRuns: ({
    id: UUIDString;
    name: string;
    status: string;
    seed?: number | null;
    totalTimesteps?: number | null;
    notes?: string | null;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & SimulationRun_Key)[];
}

export interface ListSnapshotsByBranchData {
  simulationSnapshots: ({
    id: UUIDString;
    timestep: number;
    accessibleStatesCount?: number | null;
    degreeOfFreedomRatio?: number | null;
    constraintIndex?: number | null;
    isBifurcationPoint?: boolean | null;
    sentienceThresholdMet?: boolean | null;
    bifurcationReason?: string | null;
    summaryJson?: string | null;
    createdAt: TimestampString;
  } & SimulationSnapshot_Key)[];
}

export interface ListSnapshotsByBranchVariables {
  branchId: UUIDString;
}

export interface RecordSimulationSnapshotData {
  simulationSnapshot_insert: SimulationSnapshot_Key;
}

export interface RecordSimulationSnapshotVariables {
  branchId: UUIDString;
  timestep: number;
  timestampMs?: number | null;
  accessibleStatesCount?: number | null;
  degreeOfFreedomRatio?: number | null;
  constraintIndex?: number | null;
  isBifurcationPoint?: boolean | null;
  sentienceThresholdMet?: boolean | null;
  bifurcationReason?: string | null;
  summaryJson?: string | null;
}

export interface SimulationRun_Key {
  id: UUIDString;
  __typename?: 'SimulationRun_Key';
}

export interface SimulationSnapshot_Key {
  id: UUIDString;
  __typename?: 'SimulationSnapshot_Key';
}

export interface TargetComparisonReport_Key {
  id: UUIDString;
  __typename?: 'TargetComparisonReport_Key';
}

export interface UpdateSimulationRunData {
  simulationRun_update?: SimulationRun_Key | null;
}

export interface UpdateSimulationRunVariables {
  id: UUIDString;
  status?: string | null;
  totalTimesteps?: number | null;
  notes?: string | null;
}

interface CreateSimulationRunRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSimulationRunVariables): MutationRef<CreateSimulationRunData, CreateSimulationRunVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateSimulationRunVariables): MutationRef<CreateSimulationRunData, CreateSimulationRunVariables>;
  operationName: string;
}
export const createSimulationRunRef: CreateSimulationRunRef;

export function createSimulationRun(vars: CreateSimulationRunVariables): MutationPromise<CreateSimulationRunData, CreateSimulationRunVariables>;
export function createSimulationRun(dc: DataConnect, vars: CreateSimulationRunVariables): MutationPromise<CreateSimulationRunData, CreateSimulationRunVariables>;

interface UpdateSimulationRunRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateSimulationRunVariables): MutationRef<UpdateSimulationRunData, UpdateSimulationRunVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateSimulationRunVariables): MutationRef<UpdateSimulationRunData, UpdateSimulationRunVariables>;
  operationName: string;
}
export const updateSimulationRunRef: UpdateSimulationRunRef;

export function updateSimulationRun(vars: UpdateSimulationRunVariables): MutationPromise<UpdateSimulationRunData, UpdateSimulationRunVariables>;
export function updateSimulationRun(dc: DataConnect, vars: UpdateSimulationRunVariables): MutationPromise<UpdateSimulationRunData, UpdateSimulationRunVariables>;

interface CreateCounterfactualBranchRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCounterfactualBranchVariables): MutationRef<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateCounterfactualBranchVariables): MutationRef<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;
  operationName: string;
}
export const createCounterfactualBranchRef: CreateCounterfactualBranchRef;

export function createCounterfactualBranch(vars: CreateCounterfactualBranchVariables): MutationPromise<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;
export function createCounterfactualBranch(dc: DataConnect, vars: CreateCounterfactualBranchVariables): MutationPromise<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;

interface RecordSimulationSnapshotRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RecordSimulationSnapshotVariables): MutationRef<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RecordSimulationSnapshotVariables): MutationRef<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;
  operationName: string;
}
export const recordSimulationSnapshotRef: RecordSimulationSnapshotRef;

export function recordSimulationSnapshot(vars: RecordSimulationSnapshotVariables): MutationPromise<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;
export function recordSimulationSnapshot(dc: DataConnect, vars: RecordSimulationSnapshotVariables): MutationPromise<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;

interface CreateComparisonReportRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateComparisonReportVariables): MutationRef<CreateComparisonReportData, CreateComparisonReportVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateComparisonReportVariables): MutationRef<CreateComparisonReportData, CreateComparisonReportVariables>;
  operationName: string;
}
export const createComparisonReportRef: CreateComparisonReportRef;

export function createComparisonReport(vars: CreateComparisonReportVariables): MutationPromise<CreateComparisonReportData, CreateComparisonReportVariables>;
export function createComparisonReport(dc: DataConnect, vars: CreateComparisonReportVariables): MutationPromise<CreateComparisonReportData, CreateComparisonReportVariables>;

interface ListSimulationRunsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSimulationRunsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListSimulationRunsData, undefined>;
  operationName: string;
}
export const listSimulationRunsRef: ListSimulationRunsRef;

export function listSimulationRuns(options?: ExecuteQueryOptions): QueryPromise<ListSimulationRunsData, undefined>;
export function listSimulationRuns(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSimulationRunsData, undefined>;

interface GetSimulationRunRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetSimulationRunVariables): QueryRef<GetSimulationRunData, GetSimulationRunVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetSimulationRunVariables): QueryRef<GetSimulationRunData, GetSimulationRunVariables>;
  operationName: string;
}
export const getSimulationRunRef: GetSimulationRunRef;

export function getSimulationRun(vars: GetSimulationRunVariables, options?: ExecuteQueryOptions): QueryPromise<GetSimulationRunData, GetSimulationRunVariables>;
export function getSimulationRun(dc: DataConnect, vars: GetSimulationRunVariables, options?: ExecuteQueryOptions): QueryPromise<GetSimulationRunData, GetSimulationRunVariables>;

interface ListBranchesByRunRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListBranchesByRunVariables): QueryRef<ListBranchesByRunData, ListBranchesByRunVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListBranchesByRunVariables): QueryRef<ListBranchesByRunData, ListBranchesByRunVariables>;
  operationName: string;
}
export const listBranchesByRunRef: ListBranchesByRunRef;

export function listBranchesByRun(vars: ListBranchesByRunVariables, options?: ExecuteQueryOptions): QueryPromise<ListBranchesByRunData, ListBranchesByRunVariables>;
export function listBranchesByRun(dc: DataConnect, vars: ListBranchesByRunVariables, options?: ExecuteQueryOptions): QueryPromise<ListBranchesByRunData, ListBranchesByRunVariables>;

interface ListSnapshotsByBranchRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListSnapshotsByBranchVariables): QueryRef<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListSnapshotsByBranchVariables): QueryRef<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;
  operationName: string;
}
export const listSnapshotsByBranchRef: ListSnapshotsByBranchRef;

export function listSnapshotsByBranch(vars: ListSnapshotsByBranchVariables, options?: ExecuteQueryOptions): QueryPromise<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;
export function listSnapshotsByBranch(dc: DataConnect, vars: ListSnapshotsByBranchVariables, options?: ExecuteQueryOptions): QueryPromise<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;

interface ListComparisonReportsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListComparisonReportsVariables): QueryRef<ListComparisonReportsData, ListComparisonReportsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListComparisonReportsVariables): QueryRef<ListComparisonReportsData, ListComparisonReportsVariables>;
  operationName: string;
}
export const listComparisonReportsRef: ListComparisonReportsRef;

export function listComparisonReports(vars: ListComparisonReportsVariables, options?: ExecuteQueryOptions): QueryPromise<ListComparisonReportsData, ListComparisonReportsVariables>;
export function listComparisonReports(dc: DataConnect, vars: ListComparisonReportsVariables, options?: ExecuteQueryOptions): QueryPromise<ListComparisonReportsData, ListComparisonReportsVariables>;

