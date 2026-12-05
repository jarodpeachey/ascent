import { cx } from './cx.js'

export function Card({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cx('rounded-lg bg-surface shadow-card border-theme', className)} {...props}>
      {children}
    </Tag>
  )
}
