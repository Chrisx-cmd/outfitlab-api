import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { PaginationQueryDto } from '../dto/pagination-query.dto';
import { getOffset, paginate } from './paginate';

describe('paginación', () => {
  it('calcula los metadatos y el desplazamiento', () => {
    const query = { page: 2, limit: 20 };

    expect(getOffset(query)).toBe(20);

    expect(paginate(['prenda'], 45, query)).toEqual({
      data: ['prenda'],
      meta: {
        total: 45,
        page: 2,
        limit: 20,
        totalPages: 3,
      },
    });
  });

  it('usa página 1 y límite 20 por defecto', () => {
    const query = plainToInstance(PaginationQueryDto, {});

    expect(validateSync(query)).toHaveLength(0);
    expect(query).toEqual({ page: 1, limit: 20 });
  });

  it.each([{ page: '0' }, { limit: '101' }, { page: 'abc' }])(
    'rechaza %j',
    (value) => {
      const query = plainToInstance(PaginationQueryDto, value);

      expect(validateSync(query)).toHaveLength(1);
    },
  );
});
