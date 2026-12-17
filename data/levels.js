// 每单逐件交付。第 1 天每只猫只点一样。
const levels = [{
  day: 1, duration: 180, seats: 3, goals: [0, 95, 190],
  unlock: ['wrap', 'tuna', 'chicken', 'cookie'], maxItems: 1,
  arrivals: [
    [0, 'ginger', ['wrap:tuna']], [10, 'calico', ['cookie']],
    [22, 'ginger', ['wrap:chicken']], [35, 'calico', ['wrap:tuna']],
    [49, 'ginger', ['cookie']], [62, 'calico', ['wrap:chicken']],
    [76, 'ginger', ['wrap:tuna']], [89, 'calico', ['cookie']],
    [103, 'ginger', ['wrap:chicken']], [116, 'calico', ['cookie']],
    [128, 'ginger', ['wrap:tuna']], [139, 'calico', ['wrap:chicken']],
    [151, 'ginger', ['cookie']]
  ].map(([at, cat, order]) => ({ at, cat, order }))
}];
