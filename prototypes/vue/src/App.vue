<script setup>
import { computed, ref } from 'vue'

const plans = [
  { name: '体验版', price: 9.9, note: '按次使用' },
  { name: '标准版', price: 29.9, note: '按次使用' },
  { name: '进阶版', price: 59.9, note: '按次使用' },
]
const selected = ref(plans[1])
const method = ref('支付宝')
const contact = ref('')
const message = ref('')
const formattedPrice = computed(() => `¥${selected.value.price.toFixed(2)}`)
function continueDemo() {
  message.value = `原型演示：已选择${method.value}，金额 ${formattedPrice.value}。未创建订单，也未发生扣款。`
}
</script>

<template>
  <main class="wrap">
    <header class="top"><div class="brand">✦ 轻享服务</div><div class="secure">◇ 安全演示页面</div></header>
    <section class="hero"><div class="eyebrow">Simple · Secure · Fast</div><h1>完成你的订单</h1><p>选择服务方案，确认金额后继续</p></section>
    <div class="layout">
      <section class="card">
        <h2>选择服务方案</h2>
        <div class="plans" role="group" aria-label="服务方案">
          <button v-for="plan in plans" :key="plan.name" class="plan" :class="{ active: selected.name === plan.name }" @click="selected = plan">
            <strong>{{ plan.name }}</strong><small>¥{{ plan.price.toFixed(2) }} / 次</small>
          </button>
        </div>
        <label class="label" for="contact">联系邮箱（选填）</label><input id="contact" v-model="contact" type="email" placeholder="name@example.com" autocomplete="email">
        <div class="line"></div><h2>选择演示支付方式</h2>
        <div class="methods"><button v-for="item in ['支付宝', '微信支付']" :key="item" class="method" :class="{ active: method === item }" @click="method = item">{{ item }}</button></div>
      </section>
      <aside class="card summary"><h2>订单摘要</h2><div class="product"><div class="icon">✧</div><div><strong>{{ selected.name }}服务</strong><div class="muted">数字服务 · 演示订单</div></div></div><div class="line"></div><div class="total"><span>应付金额</span><strong class="amount">{{ formattedPrice }}</strong></div><button class="pay" @click="continueDemo">确认并继续</button><p class="fine">此页面仅为 UI 原型。点击不会产生真实扣款或创建订单。</p><div v-if="message" class="toast" role="status" aria-live="polite">{{ message }}</div></aside>
    </div>
    <footer class="footer">安全收银台原型 · 请勿输入真实支付信息</footer>
  </main>
</template>

<style>
:root{font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#f5f6fb;background:#101322;font-synthesis:none}*{box-sizing:border-box}body{margin:0;min-width:320px;min-height:100vh;background:radial-gradient(ellipse at 50% -20%,#363463 0,transparent 55%),#101322}.wrap{max-width:980px;margin:auto;padding:28px 22px 64px}.top{display:flex;justify-content:space-between;align-items:center;color:#a8adc4;font-size:13px}.brand{font-weight:750;color:#fff;letter-spacing:.3px}.secure{border:1px solid #30364c;border-radius:20px;padding:8px 12px}.hero{text-align:center;padding:56px 0 34px}.eyebrow{color:#aaa2ff;text-transform:uppercase;letter-spacing:2px;font-size:11px;font-weight:700}.hero h1{font-size:clamp(28px,5vw,42px);margin:12px 0}.hero p{color:#a8adc4;margin:0}.layout{display:grid;grid-template-columns:1fr 360px;gap:22px;align-items:start}.card{background:#191d2d;border:1px solid #2a3044;border-radius:18px;padding:24px;box-shadow:0 20px 60px #080a1438}.card h2{font-size:17px;margin:0 0 20px}.product{display:flex;gap:14px;align-items:center}.icon{width:54px;height:54px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#7770ff,#a657e8);font-size:24px}.product strong{display:block}.muted{color:#9ba2b9;font-size:13px;margin-top:5px}.line{height:1px;background:#2c3246;margin:22px 0}.plans{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.plan{padding:13px 10px;border:1px solid #333a51;border-radius:12px;background:#15192a;color:#fff;text-align:left;cursor:pointer}.plan.active{border-color:#9a8cff;background:#292646}.plan small{display:block;color:#aeb3c8;margin-top:6px}.label{display:block;font-size:13px;color:#c5c9d7;margin:18px 0 8px}input{width:100%;padding:13px 14px;border:1px solid #363d54;border-radius:10px;background:#121626;color:white;font-size:15px;outline:none}input:focus{border-color:#9388ff}.methods{display:flex;gap:10px}.method{flex:1;background:#15192a;color:#d9dced;border:1px solid #333a51;padding:12px;border-radius:10px;cursor:pointer}.method.active{border-color:#9388ff;color:white}.total{display:flex;justify-content:space-between;align-items:center;color:#aeb3c8}.amount{font-size:30px;font-weight:750;color:#fff}.pay{width:100%;margin-top:22px;border:0;border-radius:11px;padding:15px;background:linear-gradient(100deg,#766dff,#9a5be9);color:white;font-weight:750;font-size:16px;cursor:pointer}.fine{font-size:11px;color:#8289a2;text-align:center;line-height:1.6;margin:14px 0 0}.footer{text-align:center;color:#727991;font-size:12px;margin:26px 0}.toast{margin-top:14px;padding:12px;border-radius:10px;background:#252a40;color:#d6d3ff;font-size:13px}@media(max-width:720px){.wrap{padding:20px 15px 40px}.hero{padding:42px 0 28px}.layout{grid-template-columns:1fr}.summary{order:-1}.card{padding:20px}.plans{gap:7px}.plan{padding:11px 8px}}
</style>
