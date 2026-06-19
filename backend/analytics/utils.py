"""
AI Insights generator — ported from frontend's services/ai.ts.
Rule-based financial insights generation.
"""


def generate_insights(transactions):
    """
    Generate AI-like financial insights based on transaction data.
    Matches the frontend's AIInsight type structure.
    """
    insights = []

    # Calculate summary
    total_income = sum(
        float(t.amount) for t in transactions if t.type == 'income'
    )
    total_expenses = sum(
        float(t.amount) for t in transactions if t.type == 'expense'
    )
    net_balance = total_income - total_expenses
    savings_rate = ((total_income - total_expenses) / total_income * 100) if total_income > 0 else 0

    # Top expense categories
    expense_by_category = {}
    for t in transactions:
        if t.type == 'expense':
            cat = t.category
            expense_by_category[cat] = expense_by_category.get(cat, 0) + float(t.amount)

    top_categories = sorted(
        expense_by_category.items(), key=lambda x: x[1], reverse=True
    )[:3]

    # ─── Saving Tips ───
    if savings_rate < 20:
        insights.append({
            'type': 'saving_tip',
            'title': 'Boost Your Savings Rate',
            'description': (
                f'Your current savings rate is {savings_rate:.1f}%. Financial experts recommend '
                f'saving at least 20% of your income. Try the 50/30/20 rule: 50% needs, '
                f'30% wants, 20% savings.'
            ),
            'icon': 'piggy-bank',
            'color': '#10B981',
        })
    else:
        insights.append({
            'type': 'saving_tip',
            'title': 'Great Savings Habit! 🎉',
            'description': (
                f"You're saving {savings_rate:.1f}% of your income, which is above the "
                f"recommended 20%. Consider investing the surplus in diversified assets "
                f"for long-term growth."
            ),
            'icon': 'star',
            'color': '#10B981',
        })

    # ─── Expense Analysis ───
    if top_categories:
        top_cat, top_amount = top_categories[0]
        if total_expenses > 0:
            percentage = (top_amount / total_expenses) * 100
            insights.append({
                'type': 'expense_analysis',
                'title': f'{top_cat} is Your Top Expense',
                'description': (
                    f'{top_cat} accounts for {percentage:.1f}% of your total spending '
                    f'(${top_amount:,.0f}). Review if all expenses in this category are '
                    f'necessary and look for ways to optimize.'
                ),
                'icon': 'chart-pie',
                'color': '#EF4444',
            })

    # ─── Budget Suggestion ───
    insights.append({
        'type': 'budget_suggestion',
        'title': 'Smart Budget Allocation',
        'description': (
            f'Based on your income of ${total_income:,.0f}, consider allocating: '
            f'${total_income * 0.5:,.0f} for essentials, '
            f'${total_income * 0.3:,.0f} for lifestyle, and '
            f'${total_income * 0.2:,.0f} for savings & investments.'
        ),
        'icon': 'calculator',
        'color': '#F59E0B',
    })

    # ─── Monthly Insight ───
    if total_expenses > total_income * 0.8:
        trend = 'increasing'
        trend_msg = (
            'Your spending has been increasing. Consider reviewing recent purchases '
            'and setting stricter category limits.'
        )
    elif total_expenses < total_income * 0.5:
        trend = 'decreasing'
        trend_msg = (
            'Great job! Your spending trend is decreasing. Keep up the discipline '
            'and redirect savings toward your goals.'
        )
    else:
        trend = 'stable'
        trend_msg = (
            'Your spending has been stable. This consistency is good — make sure it '
            'aligns with your financial goals.'
        )

    insights.append({
        'type': 'monthly_insight',
        'title': 'Monthly Spending Trend',
        'description': trend_msg,
        'icon': 'trending-up',
        'color': '#6C63FF',
    })

    # ─── Investment Note ───
    insights.append({
        'type': 'investment_note',
        'title': 'Investment Consideration',
        'description': (
            f'With a net balance of ${net_balance:,.0f}, you might consider diversified '
            f'index funds or high-yield savings accounts. ⚠️ Disclaimer: This is not '
            f'financial advice. Please consult a certified financial advisor before '
            f'making investment decisions.'
        ),
        'icon': 'chart-line',
        'color': '#3B82F6',
    })

    return insights
