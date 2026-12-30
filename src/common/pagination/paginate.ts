import { PaginationMetaDto } from '../dto/pagination-meta.dto';
import { PaginationQueryDto } from '../dto/pagination-query.dto';

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMetaDto;
}

export function getOffset({ page, limit }: PaginationQueryDto): number {
  return (page - 1) * limit;
}

export function paginate<T>(
  data: T[],
  total: number,
  { page, limit }: PaginationQueryDto,
): PaginatedResponse<T> {
  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}
