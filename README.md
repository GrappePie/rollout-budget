![Rollout Budget capacity worksheet](assets/rollout-budget-banner.svg)

**[Open the rollout planner](https://grappepie.github.io/rollout-budget/)**

# Rollout Budget

A static, dependency-free preflight calculator for the Kubernetes Deployment `RollingUpdate` strategy. Enter the desired replica count, `maxSurge`, and `maxUnavailable` to see the requested Pod ceiling and availability floor target before a rollout.

## Try locally

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8080. The tool runs in the browser. It requests no credentials, sends no input over the network, and does not read, write, or contact a cluster. For example, with one replica and the default 25% budgets, the results are 2 requested Pods and a target of 1 available Pod.

## Read the schematic

| Preset | Desired | Surge | Unavailable | Request ceiling | Target floor |
| --- | ---: | ---: | ---: | ---: | ---: |
| One replica | 1 | 25% | 25% | 2 | 1 |
| Percentage rounding | 7 | 25% | 25% | 9 | 6 |
| No-surge edge case | 1 | 0 | 25% | 1 | 0 |

Solid blue is the target available count, hatch is the allowed unavailable portion of desired replicas, and orange dashes are surge allowance. Up to 36 slots, each equals one Pod; above that the diagram shows an approximate, bounded mix, with exact values still shown in text. This is a capacity sketch, not a timeline.

## Model and limits

Percentages use the desired replica count. Surge rounds up, unavailable rounds down, and the effective unavailable amount is capped at the desired count. Both configured budgets cannot be zero. When both values resolve to zero despite a nonzero configuration, the Deployment controller's arithmetic uses one unavailable Pod so the update can make progress. Zero desired replicas and request ceilings outside the signed 32-bit replica range are outside this tool’s scope.

The request ceiling excludes terminating Pods, which may still use resources. The availability floor is a rollout target, not an uptime guarantee: readiness, `minReadySeconds`, quotas, capacity, and concurrent changes can delay or prevent progress. A PodDisruptionBudget governs voluntary evictions; it is not a cap on this Deployment's rolling update. The tool does not simulate timing, autoscaling, evictions, or failures.

## Tests and GitHub Pages

Run `node --test tests/budget.test.js` (Node.js 22+). Pull requests run unit tests. To publish the static site on GitHub Pages, set **Settings → Pages → Source → GitHub Actions** and run the **Deploy static site** workflow on `main`, or push to `main`. Only `site/` is deployed.

## References

- [Kubernetes: Deployment rolling updates](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment)
- [Kubernetes: Pod disruptions](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/)
- [Kubernetes controller source: ResolveFenceposts and MaxUnavailable](https://github.com/kubernetes/kubernetes/blob/v1.35.0/pkg/controller/deployment/util/deployment_util.go)
- [Kubernetes validation source: ValidateRollingUpdateDeployment](https://github.com/kubernetes/kubernetes/blob/v1.35.0/pkg/apis/apps/validation/validation.go)

[MIT License](LICENSE)
