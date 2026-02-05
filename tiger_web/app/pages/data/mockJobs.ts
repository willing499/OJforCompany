export enum JobType {
  SOCIAL = '社招',
  CAMPUS = '校招',
  INTERN = '实习'
}

export enum JobCategory {
  ENGINEERING = '工程',
  RESEARCH = '研发',
  PRODUCT = '产品',
  DESIGN = '设计',
  MARKETING = '市场',
  SALES = '销售'
}

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  category: JobCategory;
  type: JobType;
  publishDate: string;
}

export interface FilterState {
  search: string;
  location: string;
  category: string;
  type: JobType;
}

export const MOCK_JOBS: Job[] = [
  {
    id: '1',
    title: 'C++ 高级研发工程师',
    department: '研发部',
    location: '杭州',
    category: JobCategory.ENGINEERING,
    type: JobType.SOCIAL,
    publishDate: '2024-01-15'
  },
  {
    id: '2',
    title: '网格算法工程师',
    department: '算法部',
    location: '杭州',
    category: JobCategory.RESEARCH,
    type: JobType.SOCIAL,
    publishDate: '2024-01-20'
  },
  {
    id: '3',
    title: '前端开发工程师',
    department: '产品部',
    location: '上海',
    category: JobCategory.PRODUCT,
    type: JobType.SOCIAL,
    publishDate: '2024-01-18'
  }
];
