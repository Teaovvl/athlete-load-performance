/** Public API of the athletes feature. */
export { AthleteProfileContainer } from './containers/AthleteProfileContainer';
export { AthletesListContainer } from './containers/AthletesListContainer';
export { useAthletes } from './hooks/useAthletes';
export {
  default as athletesReducer,
  fetchAthletes,
  selectAllAthletes,
  selectAthleteById,
  selectAthleteNames,
} from './model/athletesSlice';
