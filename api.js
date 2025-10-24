const URL = 'https://opentdb.com/api_category.php';

export async function fetchCategories() {
  try {
    const response = await fetch(URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    if (!data.trivia_categories) {
      throw new Error('Invalid API response: missing trivia_categories');
    }
    return data.trivia_categories;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
}
export async function fetchQuestions(settings = {}) {
  const { amount = 10, category = '', difficulty = '', type = '' } = settings;
  let url = `https://opentdb.com/api.php?amount=${encodeURIComponent(amount)}`;

  if (category) {
    url += `&category=${encodeURIComponent(category)}`;
  }
  if (difficulty) {
    url += `&difficulty=${encodeURIComponent(difficulty)}`;
  }
  if (type) {
    url += `&type=${encodeURIComponent(type)}`;
  }

  try {
    // Add timeout to prevent infinite loading
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch(url, { 
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    if (!data.results) {
      throw new Error('Invalid API response: missing results');
    }
    if (data.results.length === 0) {
      throw new Error('No questions found for the selected criteria. Try different settings.');
    }
    return data.results;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Please check your internet connection and try again.');
    }
    console.error('Error fetching questions:', error);
    throw error;
  }
}

export function generateOptions(correctAnswer, incorrectAnswers) {
  const options = [...incorrectAnswers, correctAnswer];
  const shuffledOptions = [];

  while (options.length > 0) {
    const randomIndex = Math.floor(Math.random() * options.length);
    shuffledOptions.push(options.splice(randomIndex, 1)[0]);
  }

  return shuffledOptions;
} 

export const DIFFICULTY_OPTIONS = [
    { value: '', label: 'Any Difficulty' },
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
];

export const QUESTION_TYPE_OPTIONS = [
    { value: '', label: 'Any Type' },
    { value: 'multiple', label: 'Multiple Choice' },
    { value: 'boolean', label: 'True / False' },
];