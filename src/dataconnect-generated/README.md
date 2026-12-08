# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `default`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListSimulationRuns*](#listsimulationruns)
  - [*GetSimulationRun*](#getsimulationrun)
  - [*ListBranchesByRun*](#listbranchesbyrun)
  - [*ListSnapshotsByBranch*](#listsnapshotsbybranch)
  - [*ListComparisonReports*](#listcomparisonreports)
- [**Mutations**](#mutations)
  - [*CreateSimulationRun*](#createsimulationrun)
  - [*UpdateSimulationRun*](#updatesimulationrun)
  - [*CreateCounterfactualBranch*](#createcounterfactualbranch)
  - [*RecordSimulationSnapshot*](#recordsimulationsnapshot)
  - [*CreateComparisonReport*](#createcomparisonreport)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `default`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@aeiloria/dataconnect` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@aeiloria/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@aeiloria/dataconnect';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListSimulationRuns
You can execute the `ListSimulationRuns` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listSimulationRuns(options?: ExecuteQueryOptions): QueryPromise<ListSimulationRunsData, undefined>;

interface ListSimulationRunsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSimulationRunsData, undefined>;
}
export const listSimulationRunsRef: ListSimulationRunsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listSimulationRuns(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSimulationRunsData, undefined>;

interface ListSimulationRunsRef {
  ...
  (dc: DataConnect): QueryRef<ListSimulationRunsData, undefined>;
}
export const listSimulationRunsRef: ListSimulationRunsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listSimulationRunsRef:
```typescript
const name = listSimulationRunsRef.operationName;
console.log(name);
```

### Variables
The `ListSimulationRuns` query has no variables.
### Return Type
Recall that executing the `ListSimulationRuns` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListSimulationRunsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListSimulationRuns`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listSimulationRuns } from '@aeiloria/dataconnect';


// Call the `listSimulationRuns()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listSimulationRuns();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listSimulationRuns(dataConnect);

console.log(data.simulationRuns);

// Or, you can use the `Promise` API.
listSimulationRuns().then((response) => {
  const data = response.data;
  console.log(data.simulationRuns);
});
```

### Using `ListSimulationRuns`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listSimulationRunsRef } from '@aeiloria/dataconnect';


// Call the `listSimulationRunsRef()` function to get a reference to the query.
const ref = listSimulationRunsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listSimulationRunsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.simulationRuns);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.simulationRuns);
});
```

## GetSimulationRun
You can execute the `GetSimulationRun` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getSimulationRun(vars: GetSimulationRunVariables, options?: ExecuteQueryOptions): QueryPromise<GetSimulationRunData, GetSimulationRunVariables>;

interface GetSimulationRunRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetSimulationRunVariables): QueryRef<GetSimulationRunData, GetSimulationRunVariables>;
}
export const getSimulationRunRef: GetSimulationRunRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getSimulationRun(dc: DataConnect, vars: GetSimulationRunVariables, options?: ExecuteQueryOptions): QueryPromise<GetSimulationRunData, GetSimulationRunVariables>;

interface GetSimulationRunRef {
  ...
  (dc: DataConnect, vars: GetSimulationRunVariables): QueryRef<GetSimulationRunData, GetSimulationRunVariables>;
}
export const getSimulationRunRef: GetSimulationRunRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getSimulationRunRef:
```typescript
const name = getSimulationRunRef.operationName;
console.log(name);
```

### Variables
The `GetSimulationRun` query requires an argument of type `GetSimulationRunVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetSimulationRunVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `GetSimulationRun` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetSimulationRunData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetSimulationRun`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getSimulationRun, GetSimulationRunVariables } from '@aeiloria/dataconnect';

// The `GetSimulationRun` query requires an argument of type `GetSimulationRunVariables`:
const getSimulationRunVars: GetSimulationRunVariables = {
  id: ..., 
};

// Call the `getSimulationRun()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getSimulationRun(getSimulationRunVars);
// Variables can be defined inline as well.
const { data } = await getSimulationRun({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getSimulationRun(dataConnect, getSimulationRunVars);

console.log(data.simulationRun);

// Or, you can use the `Promise` API.
getSimulationRun(getSimulationRunVars).then((response) => {
  const data = response.data;
  console.log(data.simulationRun);
});
```

### Using `GetSimulationRun`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getSimulationRunRef, GetSimulationRunVariables } from '@aeiloria/dataconnect';

// The `GetSimulationRun` query requires an argument of type `GetSimulationRunVariables`:
const getSimulationRunVars: GetSimulationRunVariables = {
  id: ..., 
};

// Call the `getSimulationRunRef()` function to get a reference to the query.
const ref = getSimulationRunRef(getSimulationRunVars);
// Variables can be defined inline as well.
const ref = getSimulationRunRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getSimulationRunRef(dataConnect, getSimulationRunVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.simulationRun);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.simulationRun);
});
```

## ListBranchesByRun
You can execute the `ListBranchesByRun` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listBranchesByRun(vars: ListBranchesByRunVariables, options?: ExecuteQueryOptions): QueryPromise<ListBranchesByRunData, ListBranchesByRunVariables>;

interface ListBranchesByRunRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListBranchesByRunVariables): QueryRef<ListBranchesByRunData, ListBranchesByRunVariables>;
}
export const listBranchesByRunRef: ListBranchesByRunRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listBranchesByRun(dc: DataConnect, vars: ListBranchesByRunVariables, options?: ExecuteQueryOptions): QueryPromise<ListBranchesByRunData, ListBranchesByRunVariables>;

interface ListBranchesByRunRef {
  ...
  (dc: DataConnect, vars: ListBranchesByRunVariables): QueryRef<ListBranchesByRunData, ListBranchesByRunVariables>;
}
export const listBranchesByRunRef: ListBranchesByRunRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listBranchesByRunRef:
```typescript
const name = listBranchesByRunRef.operationName;
console.log(name);
```

### Variables
The `ListBranchesByRun` query requires an argument of type `ListBranchesByRunVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListBranchesByRunVariables {
  runId: UUIDString;
}
```
### Return Type
Recall that executing the `ListBranchesByRun` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListBranchesByRunData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListBranchesByRun`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listBranchesByRun, ListBranchesByRunVariables } from '@aeiloria/dataconnect';

// The `ListBranchesByRun` query requires an argument of type `ListBranchesByRunVariables`:
const listBranchesByRunVars: ListBranchesByRunVariables = {
  runId: ..., 
};

// Call the `listBranchesByRun()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listBranchesByRun(listBranchesByRunVars);
// Variables can be defined inline as well.
const { data } = await listBranchesByRun({ runId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listBranchesByRun(dataConnect, listBranchesByRunVars);

console.log(data.counterfactualBranches);

// Or, you can use the `Promise` API.
listBranchesByRun(listBranchesByRunVars).then((response) => {
  const data = response.data;
  console.log(data.counterfactualBranches);
});
```

### Using `ListBranchesByRun`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listBranchesByRunRef, ListBranchesByRunVariables } from '@aeiloria/dataconnect';

// The `ListBranchesByRun` query requires an argument of type `ListBranchesByRunVariables`:
const listBranchesByRunVars: ListBranchesByRunVariables = {
  runId: ..., 
};

// Call the `listBranchesByRunRef()` function to get a reference to the query.
const ref = listBranchesByRunRef(listBranchesByRunVars);
// Variables can be defined inline as well.
const ref = listBranchesByRunRef({ runId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listBranchesByRunRef(dataConnect, listBranchesByRunVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.counterfactualBranches);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.counterfactualBranches);
});
```

## ListSnapshotsByBranch
You can execute the `ListSnapshotsByBranch` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listSnapshotsByBranch(vars: ListSnapshotsByBranchVariables, options?: ExecuteQueryOptions): QueryPromise<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;

interface ListSnapshotsByBranchRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListSnapshotsByBranchVariables): QueryRef<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;
}
export const listSnapshotsByBranchRef: ListSnapshotsByBranchRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listSnapshotsByBranch(dc: DataConnect, vars: ListSnapshotsByBranchVariables, options?: ExecuteQueryOptions): QueryPromise<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;

interface ListSnapshotsByBranchRef {
  ...
  (dc: DataConnect, vars: ListSnapshotsByBranchVariables): QueryRef<ListSnapshotsByBranchData, ListSnapshotsByBranchVariables>;
}
export const listSnapshotsByBranchRef: ListSnapshotsByBranchRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listSnapshotsByBranchRef:
```typescript
const name = listSnapshotsByBranchRef.operationName;
console.log(name);
```

### Variables
The `ListSnapshotsByBranch` query requires an argument of type `ListSnapshotsByBranchVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListSnapshotsByBranchVariables {
  branchId: UUIDString;
}
```
### Return Type
Recall that executing the `ListSnapshotsByBranch` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListSnapshotsByBranchData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListSnapshotsByBranch`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listSnapshotsByBranch, ListSnapshotsByBranchVariables } from '@aeiloria/dataconnect';

// The `ListSnapshotsByBranch` query requires an argument of type `ListSnapshotsByBranchVariables`:
const listSnapshotsByBranchVars: ListSnapshotsByBranchVariables = {
  branchId: ..., 
};

// Call the `listSnapshotsByBranch()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listSnapshotsByBranch(listSnapshotsByBranchVars);
// Variables can be defined inline as well.
const { data } = await listSnapshotsByBranch({ branchId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listSnapshotsByBranch(dataConnect, listSnapshotsByBranchVars);

console.log(data.simulationSnapshots);

// Or, you can use the `Promise` API.
listSnapshotsByBranch(listSnapshotsByBranchVars).then((response) => {
  const data = response.data;
  console.log(data.simulationSnapshots);
});
```

### Using `ListSnapshotsByBranch`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listSnapshotsByBranchRef, ListSnapshotsByBranchVariables } from '@aeiloria/dataconnect';

// The `ListSnapshotsByBranch` query requires an argument of type `ListSnapshotsByBranchVariables`:
const listSnapshotsByBranchVars: ListSnapshotsByBranchVariables = {
  branchId: ..., 
};

// Call the `listSnapshotsByBranchRef()` function to get a reference to the query.
const ref = listSnapshotsByBranchRef(listSnapshotsByBranchVars);
// Variables can be defined inline as well.
const ref = listSnapshotsByBranchRef({ branchId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listSnapshotsByBranchRef(dataConnect, listSnapshotsByBranchVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.simulationSnapshots);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.simulationSnapshots);
});
```

## ListComparisonReports
You can execute the `ListComparisonReports` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listComparisonReports(vars: ListComparisonReportsVariables, options?: ExecuteQueryOptions): QueryPromise<ListComparisonReportsData, ListComparisonReportsVariables>;

interface ListComparisonReportsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListComparisonReportsVariables): QueryRef<ListComparisonReportsData, ListComparisonReportsVariables>;
}
export const listComparisonReportsRef: ListComparisonReportsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listComparisonReports(dc: DataConnect, vars: ListComparisonReportsVariables, options?: ExecuteQueryOptions): QueryPromise<ListComparisonReportsData, ListComparisonReportsVariables>;

interface ListComparisonReportsRef {
  ...
  (dc: DataConnect, vars: ListComparisonReportsVariables): QueryRef<ListComparisonReportsData, ListComparisonReportsVariables>;
}
export const listComparisonReportsRef: ListComparisonReportsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listComparisonReportsRef:
```typescript
const name = listComparisonReportsRef.operationName;
console.log(name);
```

### Variables
The `ListComparisonReports` query requires an argument of type `ListComparisonReportsVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ListComparisonReportsVariables {
  branchId: UUIDString;
}
```
### Return Type
Recall that executing the `ListComparisonReports` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListComparisonReportsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListComparisonReports`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listComparisonReports, ListComparisonReportsVariables } from '@aeiloria/dataconnect';

// The `ListComparisonReports` query requires an argument of type `ListComparisonReportsVariables`:
const listComparisonReportsVars: ListComparisonReportsVariables = {
  branchId: ..., 
};

// Call the `listComparisonReports()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listComparisonReports(listComparisonReportsVars);
// Variables can be defined inline as well.
const { data } = await listComparisonReports({ branchId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listComparisonReports(dataConnect, listComparisonReportsVars);

console.log(data.targetComparisonReports);

// Or, you can use the `Promise` API.
listComparisonReports(listComparisonReportsVars).then((response) => {
  const data = response.data;
  console.log(data.targetComparisonReports);
});
```

### Using `ListComparisonReports`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listComparisonReportsRef, ListComparisonReportsVariables } from '@aeiloria/dataconnect';

// The `ListComparisonReports` query requires an argument of type `ListComparisonReportsVariables`:
const listComparisonReportsVars: ListComparisonReportsVariables = {
  branchId: ..., 
};

// Call the `listComparisonReportsRef()` function to get a reference to the query.
const ref = listComparisonReportsRef(listComparisonReportsVars);
// Variables can be defined inline as well.
const ref = listComparisonReportsRef({ branchId: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listComparisonReportsRef(dataConnect, listComparisonReportsVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.targetComparisonReports);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.targetComparisonReports);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateSimulationRun
You can execute the `CreateSimulationRun` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createSimulationRun(vars: CreateSimulationRunVariables): MutationPromise<CreateSimulationRunData, CreateSimulationRunVariables>;

interface CreateSimulationRunRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSimulationRunVariables): MutationRef<CreateSimulationRunData, CreateSimulationRunVariables>;
}
export const createSimulationRunRef: CreateSimulationRunRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createSimulationRun(dc: DataConnect, vars: CreateSimulationRunVariables): MutationPromise<CreateSimulationRunData, CreateSimulationRunVariables>;

interface CreateSimulationRunRef {
  ...
  (dc: DataConnect, vars: CreateSimulationRunVariables): MutationRef<CreateSimulationRunData, CreateSimulationRunVariables>;
}
export const createSimulationRunRef: CreateSimulationRunRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createSimulationRunRef:
```typescript
const name = createSimulationRunRef.operationName;
console.log(name);
```

### Variables
The `CreateSimulationRun` mutation requires an argument of type `CreateSimulationRunVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateSimulationRunVariables {
  name: string;
  seed?: number | null;
  notes?: string | null;
}
```
### Return Type
Recall that executing the `CreateSimulationRun` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateSimulationRunData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateSimulationRunData {
  simulationRun_insert: SimulationRun_Key;
}
```
### Using `CreateSimulationRun`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createSimulationRun, CreateSimulationRunVariables } from '@aeiloria/dataconnect';

// The `CreateSimulationRun` mutation requires an argument of type `CreateSimulationRunVariables`:
const createSimulationRunVars: CreateSimulationRunVariables = {
  name: ..., 
  seed: ..., // optional
  notes: ..., // optional
};

// Call the `createSimulationRun()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createSimulationRun(createSimulationRunVars);
// Variables can be defined inline as well.
const { data } = await createSimulationRun({ name: ..., seed: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createSimulationRun(dataConnect, createSimulationRunVars);

console.log(data.simulationRun_insert);

// Or, you can use the `Promise` API.
createSimulationRun(createSimulationRunVars).then((response) => {
  const data = response.data;
  console.log(data.simulationRun_insert);
});
```

### Using `CreateSimulationRun`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createSimulationRunRef, CreateSimulationRunVariables } from '@aeiloria/dataconnect';

// The `CreateSimulationRun` mutation requires an argument of type `CreateSimulationRunVariables`:
const createSimulationRunVars: CreateSimulationRunVariables = {
  name: ..., 
  seed: ..., // optional
  notes: ..., // optional
};

// Call the `createSimulationRunRef()` function to get a reference to the mutation.
const ref = createSimulationRunRef(createSimulationRunVars);
// Variables can be defined inline as well.
const ref = createSimulationRunRef({ name: ..., seed: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createSimulationRunRef(dataConnect, createSimulationRunVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.simulationRun_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.simulationRun_insert);
});
```

## UpdateSimulationRun
You can execute the `UpdateSimulationRun` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateSimulationRun(vars: UpdateSimulationRunVariables): MutationPromise<UpdateSimulationRunData, UpdateSimulationRunVariables>;

interface UpdateSimulationRunRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateSimulationRunVariables): MutationRef<UpdateSimulationRunData, UpdateSimulationRunVariables>;
}
export const updateSimulationRunRef: UpdateSimulationRunRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateSimulationRun(dc: DataConnect, vars: UpdateSimulationRunVariables): MutationPromise<UpdateSimulationRunData, UpdateSimulationRunVariables>;

interface UpdateSimulationRunRef {
  ...
  (dc: DataConnect, vars: UpdateSimulationRunVariables): MutationRef<UpdateSimulationRunData, UpdateSimulationRunVariables>;
}
export const updateSimulationRunRef: UpdateSimulationRunRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateSimulationRunRef:
```typescript
const name = updateSimulationRunRef.operationName;
console.log(name);
```

### Variables
The `UpdateSimulationRun` mutation requires an argument of type `UpdateSimulationRunVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateSimulationRunVariables {
  id: UUIDString;
  status?: string | null;
  totalTimesteps?: number | null;
  notes?: string | null;
}
```
### Return Type
Recall that executing the `UpdateSimulationRun` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateSimulationRunData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateSimulationRunData {
  simulationRun_update?: SimulationRun_Key | null;
}
```
### Using `UpdateSimulationRun`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateSimulationRun, UpdateSimulationRunVariables } from '@aeiloria/dataconnect';

// The `UpdateSimulationRun` mutation requires an argument of type `UpdateSimulationRunVariables`:
const updateSimulationRunVars: UpdateSimulationRunVariables = {
  id: ..., 
  status: ..., // optional
  totalTimesteps: ..., // optional
  notes: ..., // optional
};

// Call the `updateSimulationRun()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateSimulationRun(updateSimulationRunVars);
// Variables can be defined inline as well.
const { data } = await updateSimulationRun({ id: ..., status: ..., totalTimesteps: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateSimulationRun(dataConnect, updateSimulationRunVars);

console.log(data.simulationRun_update);

// Or, you can use the `Promise` API.
updateSimulationRun(updateSimulationRunVars).then((response) => {
  const data = response.data;
  console.log(data.simulationRun_update);
});
```

### Using `UpdateSimulationRun`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateSimulationRunRef, UpdateSimulationRunVariables } from '@aeiloria/dataconnect';

// The `UpdateSimulationRun` mutation requires an argument of type `UpdateSimulationRunVariables`:
const updateSimulationRunVars: UpdateSimulationRunVariables = {
  id: ..., 
  status: ..., // optional
  totalTimesteps: ..., // optional
  notes: ..., // optional
};

// Call the `updateSimulationRunRef()` function to get a reference to the mutation.
const ref = updateSimulationRunRef(updateSimulationRunVars);
// Variables can be defined inline as well.
const ref = updateSimulationRunRef({ id: ..., status: ..., totalTimesteps: ..., notes: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateSimulationRunRef(dataConnect, updateSimulationRunVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.simulationRun_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.simulationRun_update);
});
```

## CreateCounterfactualBranch
You can execute the `CreateCounterfactualBranch` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createCounterfactualBranch(vars: CreateCounterfactualBranchVariables): MutationPromise<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;

interface CreateCounterfactualBranchRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCounterfactualBranchVariables): MutationRef<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;
}
export const createCounterfactualBranchRef: CreateCounterfactualBranchRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createCounterfactualBranch(dc: DataConnect, vars: CreateCounterfactualBranchVariables): MutationPromise<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;

interface CreateCounterfactualBranchRef {
  ...
  (dc: DataConnect, vars: CreateCounterfactualBranchVariables): MutationRef<CreateCounterfactualBranchData, CreateCounterfactualBranchVariables>;
}
export const createCounterfactualBranchRef: CreateCounterfactualBranchRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createCounterfactualBranchRef:
```typescript
const name = createCounterfactualBranchRef.operationName;
console.log(name);
```

### Variables
The `CreateCounterfactualBranch` mutation requires an argument of type `CreateCounterfactualBranchVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateCounterfactualBranchVariables {
  runId: UUIDString;
  name: string;
  forkTimestep: number;
  divergenceTrigger: string;
  dominantPhase: string;
}
```
### Return Type
Recall that executing the `CreateCounterfactualBranch` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateCounterfactualBranchData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateCounterfactualBranchData {
  counterfactualBranch_insert: CounterfactualBranch_Key;
}
```
### Using `CreateCounterfactualBranch`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createCounterfactualBranch, CreateCounterfactualBranchVariables } from '@aeiloria/dataconnect';

// The `CreateCounterfactualBranch` mutation requires an argument of type `CreateCounterfactualBranchVariables`:
const createCounterfactualBranchVars: CreateCounterfactualBranchVariables = {
  runId: ..., 
  name: ..., 
  forkTimestep: ..., 
  divergenceTrigger: ..., 
  dominantPhase: ..., 
};

// Call the `createCounterfactualBranch()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createCounterfactualBranch(createCounterfactualBranchVars);
// Variables can be defined inline as well.
const { data } = await createCounterfactualBranch({ runId: ..., name: ..., forkTimestep: ..., divergenceTrigger: ..., dominantPhase: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createCounterfactualBranch(dataConnect, createCounterfactualBranchVars);

console.log(data.counterfactualBranch_insert);

// Or, you can use the `Promise` API.
createCounterfactualBranch(createCounterfactualBranchVars).then((response) => {
  const data = response.data;
  console.log(data.counterfactualBranch_insert);
});
```

### Using `CreateCounterfactualBranch`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createCounterfactualBranchRef, CreateCounterfactualBranchVariables } from '@aeiloria/dataconnect';

// The `CreateCounterfactualBranch` mutation requires an argument of type `CreateCounterfactualBranchVariables`:
const createCounterfactualBranchVars: CreateCounterfactualBranchVariables = {
  runId: ..., 
  name: ..., 
  forkTimestep: ..., 
  divergenceTrigger: ..., 
  dominantPhase: ..., 
};

// Call the `createCounterfactualBranchRef()` function to get a reference to the mutation.
const ref = createCounterfactualBranchRef(createCounterfactualBranchVars);
// Variables can be defined inline as well.
const ref = createCounterfactualBranchRef({ runId: ..., name: ..., forkTimestep: ..., divergenceTrigger: ..., dominantPhase: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createCounterfactualBranchRef(dataConnect, createCounterfactualBranchVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.counterfactualBranch_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.counterfactualBranch_insert);
});
```

## RecordSimulationSnapshot
You can execute the `RecordSimulationSnapshot` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
recordSimulationSnapshot(vars: RecordSimulationSnapshotVariables): MutationPromise<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;

interface RecordSimulationSnapshotRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: RecordSimulationSnapshotVariables): MutationRef<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;
}
export const recordSimulationSnapshotRef: RecordSimulationSnapshotRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
recordSimulationSnapshot(dc: DataConnect, vars: RecordSimulationSnapshotVariables): MutationPromise<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;

interface RecordSimulationSnapshotRef {
  ...
  (dc: DataConnect, vars: RecordSimulationSnapshotVariables): MutationRef<RecordSimulationSnapshotData, RecordSimulationSnapshotVariables>;
}
export const recordSimulationSnapshotRef: RecordSimulationSnapshotRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the recordSimulationSnapshotRef:
```typescript
const name = recordSimulationSnapshotRef.operationName;
console.log(name);
```

### Variables
The `RecordSimulationSnapshot` mutation requires an argument of type `RecordSimulationSnapshotVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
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
```
### Return Type
Recall that executing the `RecordSimulationSnapshot` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `RecordSimulationSnapshotData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface RecordSimulationSnapshotData {
  simulationSnapshot_insert: SimulationSnapshot_Key;
}
```
### Using `RecordSimulationSnapshot`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, recordSimulationSnapshot, RecordSimulationSnapshotVariables } from '@aeiloria/dataconnect';

// The `RecordSimulationSnapshot` mutation requires an argument of type `RecordSimulationSnapshotVariables`:
const recordSimulationSnapshotVars: RecordSimulationSnapshotVariables = {
  branchId: ..., 
  timestep: ..., 
  timestampMs: ..., // optional
  accessibleStatesCount: ..., // optional
  degreeOfFreedomRatio: ..., // optional
  constraintIndex: ..., // optional
  isBifurcationPoint: ..., // optional
  sentienceThresholdMet: ..., // optional
  bifurcationReason: ..., // optional
  summaryJson: ..., // optional
};

// Call the `recordSimulationSnapshot()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await recordSimulationSnapshot(recordSimulationSnapshotVars);
// Variables can be defined inline as well.
const { data } = await recordSimulationSnapshot({ branchId: ..., timestep: ..., timestampMs: ..., accessibleStatesCount: ..., degreeOfFreedomRatio: ..., constraintIndex: ..., isBifurcationPoint: ..., sentienceThresholdMet: ..., bifurcationReason: ..., summaryJson: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await recordSimulationSnapshot(dataConnect, recordSimulationSnapshotVars);

console.log(data.simulationSnapshot_insert);

// Or, you can use the `Promise` API.
recordSimulationSnapshot(recordSimulationSnapshotVars).then((response) => {
  const data = response.data;
  console.log(data.simulationSnapshot_insert);
});
```

### Using `RecordSimulationSnapshot`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, recordSimulationSnapshotRef, RecordSimulationSnapshotVariables } from '@aeiloria/dataconnect';

// The `RecordSimulationSnapshot` mutation requires an argument of type `RecordSimulationSnapshotVariables`:
const recordSimulationSnapshotVars: RecordSimulationSnapshotVariables = {
  branchId: ..., 
  timestep: ..., 
  timestampMs: ..., // optional
  accessibleStatesCount: ..., // optional
  degreeOfFreedomRatio: ..., // optional
  constraintIndex: ..., // optional
  isBifurcationPoint: ..., // optional
  sentienceThresholdMet: ..., // optional
  bifurcationReason: ..., // optional
  summaryJson: ..., // optional
};

// Call the `recordSimulationSnapshotRef()` function to get a reference to the mutation.
const ref = recordSimulationSnapshotRef(recordSimulationSnapshotVars);
// Variables can be defined inline as well.
const ref = recordSimulationSnapshotRef({ branchId: ..., timestep: ..., timestampMs: ..., accessibleStatesCount: ..., degreeOfFreedomRatio: ..., constraintIndex: ..., isBifurcationPoint: ..., sentienceThresholdMet: ..., bifurcationReason: ..., summaryJson: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = recordSimulationSnapshotRef(dataConnect, recordSimulationSnapshotVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.simulationSnapshot_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.simulationSnapshot_insert);
});
```

## CreateComparisonReport
You can execute the `CreateComparisonReport` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createComparisonReport(vars: CreateComparisonReportVariables): MutationPromise<CreateComparisonReportData, CreateComparisonReportVariables>;

interface CreateComparisonReportRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateComparisonReportVariables): MutationRef<CreateComparisonReportData, CreateComparisonReportVariables>;
}
export const createComparisonReportRef: CreateComparisonReportRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createComparisonReport(dc: DataConnect, vars: CreateComparisonReportVariables): MutationPromise<CreateComparisonReportData, CreateComparisonReportVariables>;

interface CreateComparisonReportRef {
  ...
  (dc: DataConnect, vars: CreateComparisonReportVariables): MutationRef<CreateComparisonReportData, CreateComparisonReportVariables>;
}
export const createComparisonReportRef: CreateComparisonReportRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createComparisonReportRef:
```typescript
const name = createComparisonReportRef.operationName;
console.log(name);
```

### Variables
The `CreateComparisonReport` mutation requires an argument of type `CreateComparisonReportVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateComparisonReportVariables {
  branchId: UUIDString;
  sealedReferenceName: string;
  overallConvergenceScore?: number | null;
  verdict: string;
  scientificCritique?: string | null;
}
```
### Return Type
Recall that executing the `CreateComparisonReport` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateComparisonReportData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateComparisonReportData {
  targetComparisonReport_insert: TargetComparisonReport_Key;
}
```
### Using `CreateComparisonReport`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createComparisonReport, CreateComparisonReportVariables } from '@aeiloria/dataconnect';

// The `CreateComparisonReport` mutation requires an argument of type `CreateComparisonReportVariables`:
const createComparisonReportVars: CreateComparisonReportVariables = {
  branchId: ..., 
  sealedReferenceName: ..., 
  overallConvergenceScore: ..., // optional
  verdict: ..., 
  scientificCritique: ..., // optional
};

// Call the `createComparisonReport()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createComparisonReport(createComparisonReportVars);
// Variables can be defined inline as well.
const { data } = await createComparisonReport({ branchId: ..., sealedReferenceName: ..., overallConvergenceScore: ..., verdict: ..., scientificCritique: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createComparisonReport(dataConnect, createComparisonReportVars);

console.log(data.targetComparisonReport_insert);

// Or, you can use the `Promise` API.
createComparisonReport(createComparisonReportVars).then((response) => {
  const data = response.data;
  console.log(data.targetComparisonReport_insert);
});
```

### Using `CreateComparisonReport`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createComparisonReportRef, CreateComparisonReportVariables } from '@aeiloria/dataconnect';

// The `CreateComparisonReport` mutation requires an argument of type `CreateComparisonReportVariables`:
const createComparisonReportVars: CreateComparisonReportVariables = {
  branchId: ..., 
  sealedReferenceName: ..., 
  overallConvergenceScore: ..., // optional
  verdict: ..., 
  scientificCritique: ..., // optional
};

// Call the `createComparisonReportRef()` function to get a reference to the mutation.
const ref = createComparisonReportRef(createComparisonReportVars);
// Variables can be defined inline as well.
const ref = createComparisonReportRef({ branchId: ..., sealedReferenceName: ..., overallConvergenceScore: ..., verdict: ..., scientificCritique: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createComparisonReportRef(dataConnect, createComparisonReportVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.targetComparisonReport_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.targetComparisonReport_insert);
});
```

