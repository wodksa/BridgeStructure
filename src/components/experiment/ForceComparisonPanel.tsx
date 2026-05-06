export default function ForceComparisonPanel() {
  return (
    <section className="rounded-2xl border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
      <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">对比模式</p>
      <h2 className="mt-2 text-2xl font-semibold text-ink-950">普通梁桥与拱桥的受力差异</h2>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {[
          {
            title: "普通梁桥",
            desc: "荷载作用后，梁体主要表现为弯曲，跨中区域是解释变形趋势的重点。",
          },
          {
            title: "拱桥",
            desc: "拱形结构把竖向压力沿曲线传递到两端，桥基承接拱脚压力。",
          },
          {
            title: "敞肩拱桥",
            desc: "小拱减轻桥体自重并利于泄洪，使结构效率和环境适应性进一步提升。",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-bronze-500/16 bg-rice-100/70 p-4">
            <h3 className="font-semibold text-ink-950">{item.title}</h3>
            <p className="mt-2 text-sm leading-7 text-slate-700">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
