export const resolveEpicSessionPlaytimePolicy = (
  activeImport: boolean,
  confirmedInstall: boolean,
  enableHydra: boolean
) => ({
  countKlausPlaytime: !activeImport || !confirmedInstall || enableHydra,
  syncEpicOnExit: activeImport && confirmedInstall,
});
