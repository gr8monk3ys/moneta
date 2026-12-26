import { fireEvent, waitFor } from '@testing-library/react-native';
import { HomeScreen } from '../src/screens/HomeScreen';
import { PlacementScreen } from '../src/screens/PlacementScreen';
import * as api from '../src/lib/api';
import { renderWithQueryClient } from './testUtils';

jest.mock('../src/lib/api', () => ({
  ...jest.requireActual('../src/lib/api'),
  fetchPlacementQuestions: jest.fn(),
  submitPlacement: jest.fn(),
  fetchProgress: jest.fn(),
  fetchToday: jest.fn()
}));

const auth = { accessToken: 'a', refreshToken: 'r', onTokensUpdated: jest.fn() };
const questions = [
  { itemId: 'q1', prompt: 'What does APR describe?', choices: ['borrowing cost', 'tax bracket'] },
  { itemId: 'q2', prompt: 'What does cap rate divide by?', choices: ['property value', 'monthly rent'] }
];

describe('PlacementScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    (api.fetchPlacementQuestions as jest.Mock).mockResolvedValue({ questions });
  });

  it('sends the answers, leaves skipped questions out, and shows the level', async () => {
    (api.submitPlacement as jest.Mock).mockResolvedValue({ userId: 'u1', level: 'F3', correctAnswers: 1, totalQuestions: 2 });
    const onExit = jest.fn();
    const screen = renderWithQueryClient(<PlacementScreen auth={auth} onExit={onExit} />);

    await waitFor(() => expect(screen.getByText('What does APR describe?')).toBeTruthy());
    expect(screen.getByText('1/2')).toBeTruthy();
    fireEvent.press(screen.getByText('borrowing cost'));
    fireEvent.press(screen.getByText('Next'));

    fireEvent.press(screen.getByText('monthly rent'));
    fireEvent.press(screen.getByText('Previous'));
    fireEvent.press(screen.getByText('Next'));
    fireEvent.press(screen.getByText('monthly rent'));
    fireEvent.press(screen.getByText('Skip and See My Level'));

    await waitFor(() => expect(screen.getByText('Planning & Stability')).toBeTruthy());
    expect(api.submitPlacement).toHaveBeenCalledWith(auth, { answers: [{ itemId: 'q1', answer: 'borrowing cost' }] });
    expect(screen.getByText('1 of 2 correct')).toBeTruthy();

    fireEvent.press(screen.getByText('Start Learning'));
    expect(onExit).toHaveBeenCalledWith(true);
  });

  it('keeps the answers when submitting fails, so the learner can try again', async () => {
    (api.submitPlacement as jest.Mock)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ userId: 'u1', level: 'F1', correctAnswers: 0, totalQuestions: 2 });
    const screen = renderWithQueryClient(<PlacementScreen auth={auth} onExit={jest.fn()} />);

    await waitFor(() => expect(screen.getByText('Skip')).toBeTruthy());
    fireEvent.press(screen.getByText('Skip'));
    fireEvent.press(screen.getByText('property value'));
    fireEvent.press(screen.getByText('See My Level'));
    await waitFor(() => expect(screen.getByText('offline')).toBeTruthy());

    fireEvent.press(screen.getByText('See My Level'));
    await waitFor(() => expect(screen.getByText('Foundations')).toBeTruthy());
  });

  it('explains a failed load and lets the learner retry or leave', async () => {
    (api.fetchPlacementQuestions as jest.Mock).mockReset()
      .mockRejectedValueOnce(new Error('load failed'))
      .mockResolvedValueOnce({ questions });
    const onExit = jest.fn();
    const screen = renderWithQueryClient(<PlacementScreen auth={auth} onExit={onExit} />);

    await waitFor(() => expect(screen.getByText('load failed')).toBeTruthy());
    fireEvent.press(screen.getByText('Back'));
    expect(onExit).toHaveBeenCalledWith(false);
    fireEvent.press(screen.getByText('Try Again'));
    await waitFor(() => expect(screen.getByText('What does APR describe?')).toBeTruthy());
  });
});

describe('placement on Home', () => {
  const progress = { userId: 'u1', currentLevel: 'F1', streakDays: 0, masteredSkills: 0, totalSkills: 0, plan: 'free', premiumActive: false };

  beforeEach(() => {
    (api.fetchToday as jest.Mock).mockResolvedValue({
      userId: 'u1',
      dueReviews: [],
      nextLesson: { lessonId: 'l1', title: 'Cash Flow', estimatedMinutes: 5 },
      features: { maxDueReviews: 3 }
    });
  });

  it('offers the check to a new learner', async () => {
    (api.fetchProgress as jest.Mock).mockResolvedValue(progress);
    const onStartPlacement = jest.fn();
    const screen = renderWithQueryClient(
      <HomeScreen userId="u1" auth={auth} onOpenLesson={jest.fn()} onStartReviews={jest.fn()} onStartPlacement={onStartPlacement} />
    );
    await waitFor(() => expect(screen.getByText('Take the Placement Check')).toBeTruthy());
    fireEvent.press(screen.getByText('Take the Placement Check'));
    expect(onStartPlacement).toHaveBeenCalled();
  });

  it('stops offering it once the learner is placed or has started', async () => {
    (api.fetchProgress as jest.Mock).mockResolvedValue({ ...progress, currentLevel: 'F3' });
    const screen = renderWithQueryClient(
      <HomeScreen userId="u1" auth={auth} onOpenLesson={jest.fn()} onStartReviews={jest.fn()} onStartPlacement={jest.fn()} />
    );
    await waitFor(() => expect(screen.getByText(/Planning & Stability/)).toBeTruthy());
    expect(screen.queryByText('Take the Placement Check')).toBeNull();
  });
});
