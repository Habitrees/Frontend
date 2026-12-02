import { Navigate, createBrowserRouter } from 'react-router-dom';
import { myHabitsRoute } from '../features/habits/routes';

/** My Habits entry point: the separate dashboard was retired.
 * The authenticated parent layout / guard will be provided when auth branches merge.
 */
export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/my-habits" replace /> },
  myHabitsRoute,
]);
