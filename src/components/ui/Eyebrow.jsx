import { cx } from './cx.js'

export const Eyebrow = ({ className, children }) => <p className={cx('eyebrow text-muted', className)}>{children}</p>
