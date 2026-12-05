import { useState } from 'react'

const plans = [
  { name: '体验版', price: 9.9 },
  { name: '标准版', price: 29.9 },
  { name: '进阶版', price: 59.9 },
]

export default function App() {
  const [selected, setSelected] = useState(plans[1])
  const [method, setMethod] = useState('支付宝')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const amount = `¥${selected.price.toFixed(2)}`

  function continueDemo() {
    setMessage(`原型演示：已选择${method}，金额 ${amount}。未创建订单，也未发生扣款。`)
  }

  return (
    <main className="wrap">
      <header className="top"><div className="brand">✦ 轻享服务</div><div className="secure">◇ 安全演示页面</div></header>
      <section className="hero"><div className="eyebrow">Simple · Secure · Fast</div><h1>完成你的订单</h1><p>选择服务方案，确认金额后继续</p></section>
      <div className="layout">
        <section className="card">
          <h2>选择服务方案</h2>
          <div className="plans" role="group" aria-label="服务方案">
            {plans.map(plan => <button key={plan.name} className={`plan ${selected.name === plan.name ? 'active' : ''}`} onClick={() => setSelected(plan)}><strong>{plan.name}</strong><small>¥{plan.price.toFixed(2)} / 次</small></button>)}
          </div>
          <label className="label" htmlFor="contact">联系邮箱（选填）</label><input id="contact" type="email" value={contact} onChange={event => setContact(event.target.value)} placeholder="name@example.com" autoComplete="email" />
          <div className="line" /><h2>选择演示支付方式</h2>
          <div className="methods">{['支付宝', '微信支付'].map(item => <button key={item} className={`method ${method === item ? 'active' : ''}`} onClick={() => setMethod(item)}>{item}</button>)}</div>
        </section>
        <aside className="card summary"><h2>订单摘要</h2><div className="product"><div className="icon">✧</div><div><strong>{selected.name}服务</strong><div className="muted">数字服务 · 演示订单</div></div></div><div className="line" /><div className="total"><span>应付金额</span><strong className="amount">{amount}</strong></div><button className="pay" onClick={continueDemo}>确认并继续</button><p className="fine">此页面仅为 UI 原型。点击不会产生真实扣款或创建订单。</p>{message && <div className="toast" role="status" aria-live="polite">{message}</div>}</aside>
      </div>
      <footer className="footer">安全收银台原型 · 请勿输入真实支付信息</footer>
    </main>
  )
}
