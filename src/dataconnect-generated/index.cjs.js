const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'default',
  service: 'aeiloria-service',
  location: 'us-central1'
};
exports.connectorConfig = connectorConfig;

const createSimulationRunRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateSimulationRun', inputVars);
}
createSimulationRunRef.operationName = 'CreateSimulationRun';
exports.createSimulationRunRef = createSimulationRunRef;

exports.createSimulationRun = function createSimulationRun(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createSimulationRunRef(dcInstance, inputVars));
}
;

const updateSimulationRunRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateSimulationRun', inputVars);
}
updateSimulationRunRef.operationName = 'UpdateSimulationRun';
exports.updateSimulationRunRef = updateSimulationRunRef;

exports.updateSimulationRun = function updateSimulationRun(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateSimulationRunRef(dcInstance, inputVars));
}
;

const createCounterfactualBranchRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateCounterfactualBranch', inputVars);
}
createCounterfactualBranchRef.operationName = 'CreateCounterfactualBranch';
exports.createCounterfactualBranchRef = createCounterfactualBranchRef;

exports.createCounterfactualBranch = function createCounterfactualBranch(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createCounterfactualBranchRef(dcInstance, inputVars));
}
;

const recordSimulationSnapshotRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RecordSimulationSnapshot', inputVars);
}
recordSimulationSnapshotRef.operationName = 'RecordSimulationSnapshot';
exports.recordSimulationSnapshotRef = recordSimulationSnapshotRef;

exports.recordSimulationSnapshot = function recordSimulationSnapshot(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(recordSimulationSnapshotRef(dcInstance, inputVars));
}
;

const createComparisonReportRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateComparisonReport', inputVars);
}
createComparisonReportRef.operationName = 'CreateComparisonReport';
exports.createComparisonReportRef = createComparisonReportRef;

exports.createComparisonReport = function createComparisonReport(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createComparisonReportRef(dcInstance, inputVars));
}
;

const listSimulationRunsRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListSimulationRuns');
}
listSimulationRunsRef.operationName = 'ListSimulationRuns';
exports.listSimulationRunsRef = listSimulationRunsRef;

exports.listSimulationRuns = function listSimulationRuns(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listSimulationRunsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const getSimulationRunRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetSimulationRun', inputVars);
}
getSimulationRunRef.operationName = 'GetSimulationRun';
exports.getSimulationRunRef = getSimulationRunRef;

exports.getSimulationRun = function getSimulationRun(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(getSimulationRunRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listBranchesByRunRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListBranchesByRun', inputVars);
}
listBranchesByRunRef.operationName = 'ListBranchesByRun';
exports.listBranchesByRunRef = listBranchesByRunRef;

exports.listBranchesByRun = function listBranchesByRun(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listBranchesByRunRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listSnapshotsByBranchRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListSnapshotsByBranch', inputVars);
}
listSnapshotsByBranchRef.operationName = 'ListSnapshotsByBranch';
exports.listSnapshotsByBranchRef = listSnapshotsByBranchRef;

exports.listSnapshotsByBranch = function listSnapshotsByBranch(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listSnapshotsByBranchRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const listComparisonReportsRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListComparisonReports', inputVars);
}
listComparisonReportsRef.operationName = 'ListComparisonReports';
exports.listComparisonReportsRef = listComparisonReportsRef;

exports.listComparisonReports = function listComparisonReports(dcOrVars, varsOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrVars, varsOrOptions, options, true, true);
  return executeQuery(listComparisonReportsRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;
