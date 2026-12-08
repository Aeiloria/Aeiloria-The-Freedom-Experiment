# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createSimulationRun, updateSimulationRun, createCounterfactualBranch, recordSimulationSnapshot, createComparisonReport, listSimulationRuns, getSimulationRun, listBranchesByRun, listSnapshotsByBranch, listComparisonReports } from '@aeiloria/dataconnect';


// Operation CreateSimulationRun:  For variables, look at type CreateSimulationRunVars in ../index.d.ts
const { data } = await CreateSimulationRun(dataConnect, createSimulationRunVars);

// Operation UpdateSimulationRun:  For variables, look at type UpdateSimulationRunVars in ../index.d.ts
const { data } = await UpdateSimulationRun(dataConnect, updateSimulationRunVars);

// Operation CreateCounterfactualBranch:  For variables, look at type CreateCounterfactualBranchVars in ../index.d.ts
const { data } = await CreateCounterfactualBranch(dataConnect, createCounterfactualBranchVars);

// Operation RecordSimulationSnapshot:  For variables, look at type RecordSimulationSnapshotVars in ../index.d.ts
const { data } = await RecordSimulationSnapshot(dataConnect, recordSimulationSnapshotVars);

// Operation CreateComparisonReport:  For variables, look at type CreateComparisonReportVars in ../index.d.ts
const { data } = await CreateComparisonReport(dataConnect, createComparisonReportVars);

// Operation ListSimulationRuns: 
const { data } = await ListSimulationRuns(dataConnect);

// Operation GetSimulationRun:  For variables, look at type GetSimulationRunVars in ../index.d.ts
const { data } = await GetSimulationRun(dataConnect, getSimulationRunVars);

// Operation ListBranchesByRun:  For variables, look at type ListBranchesByRunVars in ../index.d.ts
const { data } = await ListBranchesByRun(dataConnect, listBranchesByRunVars);

// Operation ListSnapshotsByBranch:  For variables, look at type ListSnapshotsByBranchVars in ../index.d.ts
const { data } = await ListSnapshotsByBranch(dataConnect, listSnapshotsByBranchVars);

// Operation ListComparisonReports:  For variables, look at type ListComparisonReportsVars in ../index.d.ts
const { data } = await ListComparisonReports(dataConnect, listComparisonReportsVars);


```