import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Categories from './Categories';
import { ToolProvider } from '../context/ToolContext';

function renderCategories(initialEntry = '/categories') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <ToolProvider><Categories /></ToolProvider>
    </MemoryRouter>
  );
}

describe('Categories page', () => {
  it('shows the tool directory and filters tools using a popular category', async () => {
    const user = userEvent.setup();
    renderCategories();
    expect(screen.getByRole('heading', { name: 'Explore AI tools' })).toBeInTheDocument();
    expect(screen.getByText('ChatGPT')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Coding' }));
    expect(screen.getByText('Cursor')).toBeInTheDocument();
    expect(screen.queryByText('Midjourney')).not.toBeInTheDocument();
  });

  it('filters tools from the category dropdown', async () => {
    const user = userEvent.setup();
    renderCategories();
    await user.selectOptions(screen.getByRole('combobox'), 'Video');
    expect(screen.getByText('Runway')).toBeInTheDocument();
    expect(screen.queryByText('ChatGPT')).not.toBeInTheDocument();
  });

  it('saves a tool and displays it in the saved view', async () => {
    const user = userEvent.setup();
    renderCategories();
    const chatgptCard = screen.getByText('ChatGPT').closest('.tool-card');
    await user.click(within(chatgptCard).getByRole('button', { name: 'Save' }));

    expect(within(chatgptCard).getByRole('button', { name: 'Saved' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Saved \(1\)/ }));
    expect(screen.getByRole('heading', { name: 'Saved tools' })).toBeInTheDocument();
    expect(screen.getByText('ChatGPT')).toBeInTheDocument();
  });

  it('adds a tool to comparison and displays the comparison tray', async () => {
    const user = userEvent.setup();
    renderCategories();
    const chatgptCard = screen.getByText('ChatGPT').closest('.tool-card');
    await user.click(within(chatgptCard).getByRole('button', { name: 'Compare' }));
    expect(screen.getByRole('button', { name: 'Compare 1/3' })).toBeInTheDocument();
  });

  it('reads an initial category from the URL', () => {
    renderCategories('/categories?category=Design');
    expect(screen.getByText('Midjourney')).toBeInTheDocument();
    expect(screen.queryByText('ChatGPT')).not.toBeInTheDocument();
  });
});
