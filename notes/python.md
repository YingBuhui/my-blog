本章课程目标：

- 学习python最基础的内容

**官方文档与资源**：详见 [工具导航与参考资料索引 - python](工具导航与参考资料索引.md#python)。

# python3 和 python

python3是版本升级款，不兼容之前版本的python。

为了避免混淆，许多 Linux 和 macOS 系统约定：

- python 指向 Python 2（或者保留为空）（2020 年正式停止维护）；
- python3 明确指向 Python 3。


# 环境隔离

一台电脑上，可能同时住着好几个 Python。

那问题来了：我敲 python3 的时候，用的到底是哪一个？

有一个终端命令，可以查询并回答这个问题。在 Mac 下可以输入：

```
which python3
```

如果是 Windows 或 Linux，可以看如下的对照：

| 操作系统 | 命令 |
| --- | --- |
| macOS | `which python3` |
| Linux | `which python3` 或 `command -v python3` |
| Windows（CMD） | `where python` |
| Windows（PowerShell） | `Get-Command python` 或 `where.exe python` |



还可以更进一步，把候选名单全列出来：

```
which -a python3
```

你可能会看到好几条路径（每个人机器不一样，多少不等）——排在最前面的那个，就是当前生效的。

一个值得记住的生存技能：

> 以后遇到“版本不对”“明明装了却找不到”这类怪事，第一招就是 which python3（macOS / Linux）或 where python（Windows）——先搞清楚自己此刻用的到底是哪一个 Python。很多环境问题，看一眼路径就真相大白。

如果某一次我们明确想用其中某一个版本，但它并不是 python3 这个命令指向的那个默认版本，该怎么办呢？我们可以直接在 python 命令里指明需要用到的版本号。

例如我的电脑上同时安装有 python3.12 和 python3.14，默认 python3 指向的是 python3.14：

```
% python3 --version
Python 3.14.6
```

但如果我明确想用 python3.12，就可以不用 python3 这个命令，而是直接用 python3.12：
```
% python3.12 --version
Python 3.12.9
```


**新建 Python 后端或 Agent 应用，推荐用 uv。** 每个项目有自己的环境，依赖变更跟着代码提交，团队成员和 CI 都从同一份锁文件安装。接手已有项目时，先按仓库约定恢复环境。下面是一套适合互联网研发团队的流程，各公司的工具选型会有差异。

## 三种情况怎么选

### 1. 课程、小脚本或已有 requirements.txt 的项目：venv + pip


![](../images/02/1/venv.png)

`venv` 用本机已有的 Python 创建独立环境，`pip` 把第三方包装进这个环境。下面以 macOS/Linux、已安装 Python 3.12 为例，在项目目录运行：

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -c "import sys; print(sys.executable)"
deactivate
```

打印路径应指向当前项目的 `.venv/bin/python`。也可以直接调用这个路径，省去激活步骤。团队若采用 pip-tools，可把直接依赖写进 `requirements.in`，用 `pip-compile --generate-hashes requirements.in` 生成固定版本和哈希的 `requirements.txt`。`pip freeze` 记录当前环境已装的包，可能把临时调试工具也带进去。[Python venv 文档](https://docs.python.org/3/library/venv.html) · [pip-tools 文档](https://pip-tools.readthedocs.io/en/stable/)

### 2. 多人协作的 Python 应用：uv 项目模式

uv 默认也为项目创建 `.venv`。它把解释器选择、依赖声明、锁定和运行串在一起。新增依赖用 `uv add`，接手项目用 `uv sync --locked`，运行程序用 `uv run`。适合以 Python 包为主的 API 服务、Agent 应用和命令行工具。[uv 项目指南](https://docs.astral.sh/uv/guides/projects/)

![两个项目分别使用自己的 Python 解释器和虚拟环境](../images/02/1/uv.png)

### 3. 需要一起管理原生库或已有 Conda 环境：Miniconda + Conda

![](../images/02/1/conda.png)

Miniconda 提供精简安装，实际创建环境、安装软件包的是 `conda`。当项目要一起管理 Python、GDAL 等原生库时，可以把它们放在同一套环境里。例如，为地理数据项目创建专用环境：

```bash
conda create -n geo-app -c conda-forge python=3.12 gdal
conda activate geo-app
conda env export --from-history > environment.yml
conda deactivate
```

同事拿到仓库后运行 `conda env create -f environment.yml` 即可按声明重建。这里导出的是显式安装需求；若发布要求精确复现，还应为目标平台生成锁文件。[Conda 环境管理文档](https://docs.conda.io/projects/conda/en/latest/user-guide/tasks/manage-environments.html)

## 在 IDE 里看一个 uv 项目

![左侧为项目目录，右侧为依赖声明、锁文件节选和本机虚拟环境](../images/02/1/uv目录.png)

**`uv.lock` 是一个可以打开阅读的文本文件。** 它和 `pyproject.toml` 并排放在项目根目录，内容使用 TOML 格式，由 uv 自动生成和更新。两者都提交到 Git。`.venv/` 是目录，里面才有安装好的第三方包。[uv 项目文件说明](https://docs.astral.sh/uv/concepts/projects/layout/)

图中项目允许 `httpx>=0.27,<0.29`，这次锁定为 `0.28.1`。打开 `uv.lock`，搜索 `name = "httpx"`，可以从对应的 `[[package]]` 条目读起。图中只展示部分字段，完整条目还会提供安装需要的信息。

| 在锁文件里看到什么 | 怎么读 |
|---|---|
| 文件开头的 `version`、`requires-python` | 前者是锁文件格式版本，后者是项目支持的 Python 版本范围。 |
| `[[package]]` 中的 `name`、`version`、`source` | 一个包条目的名称、解析出的版本和来源。例如从 PyPI 获取的 `httpx 0.28.1`。 |
| `dependencies` | 这个包还依赖哪些包。例如项目直接依赖 `httpx`，而 `httpx` 依赖的 `httpcore` 也会有自己的条目。 |
| `wheels`、`sdist` | 对于从索引下载的包，通常记录可用安装文件的地址和哈希，供 uv 选择适合当前平台的文件并校验内容。 |

日常改依赖用 `uv add` 或 `uv remove`，让 uv 一起更新声明和锁文件。只想在原有范围内升级图中的包，用 `uv lock --upgrade-package httpx` 更新锁，再用 `uv sync --locked` 同步本机环境。[uv 锁定与同步](https://docs.astral.sh/uv/concepts/projects/sync/)

## 推荐的团队流程：以 uv 管理一个 Agent 应用

**① 建项目，约定 Python 版本。** 已安装 uv 后，项目发起人执行一次：

```bash
uv init --python 3.12 agent-api
cd agent-api
uv add httpx pydantic
uv add --dev ruff mypy pytest
```

示例按 3.12 系列开发。如果团队要统一到补丁版本，用 `uv python pin` 指定团队选定的完整版本，并让 CI 使用同一版本。

**② 提交能重建环境的文件。** `.python-version` 记录项目默认使用的解释器版本；`pyproject.toml` 声明支持的 Python 范围、直接依赖和开发工具；`uv.lock` 记录解析后的直接与间接依赖。这三个文件进 Git，生成的 `.venv/` 加入 `.gitignore`。同一份锁可以按操作系统或 CPU 架构选择适用的包；系统库和驱动仍由部署环境管理。

**③ 新人同步，开发者按需变更。** 克隆仓库后，在项目根目录执行：

```bash
uv sync --locked
uv run python -c "import sys; print(sys.executable)"
```

以后添加运行依赖用 `uv add 包名`，删除用 `uv remove 包名`。把依赖声明和锁文件的变化放进同一个 PR，评审时能看到连带升级了哪些包。

**④ PR 自动检查，通过后再发布。** 在 CI 配置团队约定的 Python 和 uv 版本。项目已有源码和测试后，在干净环境运行：

```bash
uv sync --locked
uv run --locked ruff format --check .
uv run --locked ruff check .
uv run --locked mypy .
uv run --locked pytest
```

`--locked` 会检查锁文件是否与声明一致，过期就报错；`--frozen` 会直接使用现有锁文件，跳过这项检查。本地可用 pre-commit 提前运行 Ruff，CI 统一执行合并检查。需要发布服务时，从通过测试的提交构建镜像，按团队策略扫描依赖漏洞，再部署同一镜像。内部包从团队配置的私有索引获取。[uv 锁定与同步文档](https://docs.astral.sh/uv/concepts/projects/sync/)

## 三种形式对比

| 形式 | 环境与解释器 | 提交什么 | 同事如何重建 | 优先使用场景 |
|---|---|---|---|---|
| venv + pip | 项目内 `.venv`，由指定的本机 Python 创建 | `requirements.txt`；用 pip-tools 时也提交 `requirements.in` | 用约定版本建 venv，再在环境内执行 `python -m pip install -r requirements.txt` | 学习、小脚本、已有 pip 项目 |
| uv | 默认使用项目内 `.venv`，可按版本获取 Python | `.python-version`、`pyproject.toml`、`uv.lock` | `uv sync --locked` | 新建多人协作的后端或 Agent 应用 |
| Miniconda + Conda | 每个项目分配独立 Conda 环境，可含 Python 和原生库 | `environment.yml`；精确复现时另交平台锁文件 | 按声明执行 `conda env create -f environment.yml`，有锁时按锁安装 | 科学计算、原生依赖较多、团队已有 Conda 工作流 |



