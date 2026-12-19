# DCU 课程实验运行包

用户已确认按上一轮完整 ZIP 的交互方案实施，且明确要求使用子代理。

## 范围
保留老师的 00/01/02 与配置，补写 03 Roofline、04 六算子、05 AlexNet 性能测试。默认不做选做 06，不训练分类器，不联网下载，不安装/替换学校 torch。参考值仅作为标明来源的比较项，正式屋顶只能使用本轮成功的 01/02 实测值。

## 文件与接口
- bundle/lab/common.py 共享纯数值诊断、可信计时、严格读取屋顶、原子 JSON、绘图设置。
- 04_operator_analysis.py 六算子实测，另有 operators_core.py 纯数学公式。
- 05_cnn_operator_test.py 标准 torchvision AlexNet weights=None，另有 cnn_core.py 理论逐层计算。
- 所有新增脚本从自身目录读写 results/ 和 figures/，`--device cpu --smoke` 仅供本地验证，文件必须标记 validation_only=true。默认 cuda:0，不可用时报错，禁止静默 CPU 回退。
- 正式程序只读峰值参考配置，不用本轮测量覆盖 PEAK_TFLOPS，防止分母自比。
- __main__.py/lab_app.py 为解包、后台运行、状态与导出。运行根默认 ZIP 所在目录/dcu-benchmark-v1；材料清单逐文件 SHA256。运行互斥，完成步骤安全重用，输入变化拒绝混用；失败保留日志与结果；导出保留原始 JSON/CSV、图、脚本及来源。

## 共享接口契约
`common.load_roofline(root: Path, allow_validation: bool=False) -> dict`: 必须含 peak_tflops、peak_bandwidth_gbps、ridge_point、data_source、validation_only。peak 数据源 results/peak_flops.json.results.fp32.tflops 与 results/bandwidth.json.copy_bandwidth.bandwidth_GBps，检查有限正数。
`common.measure(fn, device, warmup=5, iters=20) -> dict`: 同步后 perf_counter，多次中位数，返回 median_ms、times_ms、warmup、iters。
`common.diagnose(flops, bytes_moved, median_ms, roof) -> dict`: oi、tflops、effective_bandwidth_gbps、compute_utilization_pct、bandwidth_utilization_pct、roofline_tflops、roofline_utilization_pct、bottleneck。理想访存量而非硬件计数器；超过屋顶不得截断或隐藏。
`common.write_json(path, obj)`、`common.setup_plotting()` 返回 pyplot。
独立脚本CLI统一：`--device cuda:0|cpu`、`--smoke`。

## 验证
纯数学独立手算用例，先失败再实现；CPU小规模执行验证算子与 CNN shape/FLOPs/前反向逻辑；不把 CPU/fixture 输出当 DCU 实测。真实ZIP在路径带空格、损坏包、无设备、重复运行、失败恢复、未完成导出场景验证。学校 DCU 计时及峰值只在用户启动后获得。
