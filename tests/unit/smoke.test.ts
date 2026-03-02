import { describe, it, expect } from 'vitest';
import { z } from 'zod';

describe('Smoke Test', () => {
  it('should pass a basic math assertion', () => {
    expect(1 + 1).toBe(2);
  });

  it('should successfully parse a simple zod schema', () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    });

    const data = {
      name: 'Test User',
      age: 25,
    };

    const result = schema.safeParse(data);
    expect(result.success).toBe(true);
  });
});
